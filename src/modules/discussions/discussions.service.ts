import {
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Response } from 'express';
import { PrismaService } from '../../prisma/prisma.service';
import { daysAfterPlanting } from '../plants/plant-phase.util';
import { ErrorCode } from '../../common/constants/error-codes';

const DAILY_QUOTA = 15; // API_DOCS.md section 4.3 + Lampiran B
const SUGGESTED_PROMPTS = ['Bisa menular ke tanaman lain?', 'Berapa lama sampai pulih?'];

/**
 * ai-service answers a grounded question in roughly 6-9 seconds (8.6s measured
 * end-to-end on 19 Aug 2026). 60s leaves headroom for a slow provider while
 * still guaranteeing the client's EventSource is never left hanging forever.
 */
const AI_TIMEOUT_MS = 60_000;

/** Response body of `POST /internal/rag/answer` -- see API_DOCS.md bagian G. */
interface AiAnswer {
  answer: string;
  citations: {
    title: string;
    publisher: string;
    year: number;
    page: number | null;
    url: string | null;
  }[];
  grounded: boolean;
  provider: string | null;
  usage: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number };
}

/**
 * Why ai-service failed. Kept as distinct reasons so each gets its own
 * server-side log line instead of one catch-all. None of them reaches the
 * client verbatim: API_DOCS.md bagian G is explicit that a 401 (our shared
 * secret is wrong -- a config fault, not the user's) must not be forwarded, so
 * every reason collapses to the single documented ALL_PROVIDERS_FAILED event.
 */
type AiFailureReason = 'UNAUTHORIZED' | 'PROVIDERS_FAILED' | 'BAD_STATUS' | 'TIMEOUT' | 'NETWORK';

class AiServiceError extends Error {
  constructor(
    readonly reason: AiFailureReason,
    message: string,
  ) {
    super(message);
    this.name = 'AiServiceError';
  }
}

@Injectable()
export class DiscussionsService {
  private readonly logger = new Logger(DiscussionsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async start(userId: string, scanId: string) {
    const scan = await this.prisma.scan.findFirst({
      where: { id: scanId, userId },
      include: { plant: true, discussion: true },
    });
    if (!scan) throw new NotFoundException({ msg: 'Pindai tidak ditemukan.' });

    if (scan.discussion) {
      throw new ConflictException({
        msg: 'Pindai ini sudah punya diskusi.',
        data: { discussionId: scan.discussion.id },
      });
    }

    const discussion = await this.prisma.discussion.create({ data: { scanId, userId } });
    const predictions = scan.predictions as { label: string; confidence: number }[];
    const primary = predictions[0];

    return {
      msg: 'Diskusi dibuat',
      data: {
        discussionId: discussion.id,
        scanId,
        context: {
          commodity: scan.plant.commodity,
          daysAfterPlanting: daysAfterPlanting(scan.plant.plantedAt, scan.capturedAt),
          diagnosis: primary?.label ?? null,
          confidence: primary?.confidence ?? null,
        },
        suggestedPrompts: SUGGESTED_PROMPTS,
      },
    };
  }

  async getDiscussion(userId: string, id: string) {
    const discussion = await this.prisma.discussion.findFirst({
      where: { id, userId },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    });
    if (!discussion) throw new NotFoundException({ msg: 'Diskusi tidak ditemukan.' });

    return {
      msg: 'Diskusi',
      data: {
        discussionId: discussion.id,
        scanId: discussion.scanId,
        messages: discussion.messages.map((m) => ({
          messageId: m.id,
          role: m.role,
          content: m.content,
          citations: m.citations,
          // Also carried on the live `done` SSE event; repeated here so a
          // reopened discussion still knows which answers were ungrounded
          // ("tidak tahu") instead of rendering them as if they were sourced.
          // null on USER rows -- ai-service only reports this for answers.
          grounded: m.grounded,
          helpful: m.helpful,
          createdAt: m.createdAt,
        })),
      },
    };
  }

  async rateMessage(userId: string, messageId: string, helpful: boolean) {
    const message = await this.prisma.message.findFirst({
      where: { id: messageId, discussion: { userId } },
    });
    if (!message) throw new NotFoundException({ msg: 'Pesan tidak ditemukan.' });
    await this.prisma.message.update({ where: { id: messageId }, data: { helpful } });
    return { msg: 'Terima kasih atas penilaiannya.' };
  }

  async getQuota(userId: string) {
    const usedToday = await this.countUsedToday(userId);
    const resetAt = new Date();
    resetAt.setUTCHours(24, 0, 0, 0);
    return {
      msg: 'Kuota',
      data: {
        dailyLimit: DAILY_QUOTA,
        usedToday,
        remaining: Math.max(0, DAILY_QUOTA - usedToday),
        resetAt,
      },
    };
  }

  private async countUsedToday(userId: string): Promise<number> {
    const startOfDay = new Date();
    startOfDay.setUTCHours(0, 0, 0, 0);
    return this.prisma.message.count({
      where: { role: 'USER', discussion: { userId }, createdAt: { gte: startOfDay } },
    });
  }

  /**
   * Answers a discussion message and delivers it to the client as SSE.
   *
   * ai-service does NOT stream: `POST /internal/rag/answer` returns one JSON
   * body (verified against its own openapi.json -- `application/json`, schema
   * `Jawaban`). The client contract in API_DOCS.md 4.3 is SSE, and Flutter is
   * already built against it, so this method waits for that single JSON answer
   * and then synthesises the documented event sequence from it. The answer is
   * emitted as ONE `chunk`; it is deliberately not sliced into fake chunks,
   * because pretending to stream text that arrived all at once would misreport
   * where the latency actually is.
   *
   * The ASSISTANT row is persisted BEFORE the first event is written, so
   * `start` and `done` can both carry the real `messageId` that API_DOCS.md
   * requires -- previously the row was only created after the stream had
   * finished, so no id existed at `start` time.
   *
   * Controller calls this with @RawResponse() so the envelope and idempotency
   * interceptors leave the raw `res` stream alone.
   */
  async streamMessage(res: Response, userId: string, discussionId: string, content: string) {
    const discussion = await this.prisma.discussion.findFirst({
      where: { id: discussionId, userId },
      include: { scan: { include: { plant: true } } },
    });
    if (!discussion) throw new NotFoundException({ msg: 'Diskusi tidak ditemukan.' });

    const usedToday = await this.countUsedToday(userId);
    if (usedToday >= DAILY_QUOTA) {
      throw new ForbiddenException({
        msg: `Kuota diskusi harian habis (${DAILY_QUOTA}/${DAILY_QUOTA}). Coba lagi besok.`,
        code: ErrorCode.QUOTA_EXCEEDED,
      });
    }

    // Fetched BEFORE the new user message is inserted, so this is genuinely the
    // six prior messages and not the question being asked right now. Without
    // it, follow-ups like "berapa lama sampai pulih?" -- which our own
    // suggestedPrompts encourage -- lose all context on ai-service's side.
    const history = await this.prisma.message.findMany({
      where: { discussionId },
      orderBy: { createdAt: 'desc' },
      take: 6,
    });
    history.reverse();

    await this.prisma.message.create({ data: { discussionId, role: 'USER', content } });

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const predictions = discussion.scan.predictions as { label: string; confidence: number }[];

    let scanLabel: string | null = null;
    const topPrediction = predictions[0];
    if (topPrediction && discussion.scan.modelVersion) {
      const visionModel = await this.prisma.visionModel.findUnique({
        where: {
          commodity_version: {
            commodity: discussion.scan.plant.commodity,
            version: discussion.scan.modelVersion,
          },
        },
      });

      // The confidence threshold belongs to the model manifest and differs across commodities and releases.
      // If the top prediction confidence is below the manifest threshold (or if no matching VisionModel exists),
      // we pass null for scanLabel so the AI assistant admits uncertainty instead of hallucinating details
      // about an unverified condition. Consequently, for questions like "is this dangerous?", the assistant
      // will truthfully respond that it does not know, as "this" has no confident diagnosis when scanning fails.
      if (visionModel && topPrediction.confidence >= visionModel.confidenceThreshold) {
        scanLabel = topPrediction.label;
      }
    }

    // Only the five fields ai-service actually declares in its `Permintaan`
    // schema. daysAfterPlanting / confidence / recentScans used to be sent here
    // and were silently dropped by Pydantic; they are removed rather than
    // smuggled into `question`, because API_DOCS.md bagian G requires the
    // user's question to reach the model unmodified.
    const payload = {
      question: content,
      commodity: discussion.scan.plant.commodity,
      scanLabel,
      discussionId,
      history: history.map((m) => ({
        role: m.role === 'USER' ? 'user' : 'assistant',
        content: m.content,
      })),
    };

    try {
      const { answer, latencyMs } = await this.askAiService(payload);
      const totalTokens = this.totalTokens(answer.usage);

      const message = await this.prisma.message.create({
        data: {
          discussionId,
          role: 'ASSISTANT',
          content: answer.answer,
          citations: answer.citations,
          // `grounded: false` alongside empty citations is an honest "tidak
          // tahu", not an error -- stored and shown like any other answer.
          grounded: answer.grounded,
          model: answer.provider ?? undefined,
          totalTokens,
          latencyMs,
        },
      });

      this.writeSseEvent(res, 'start', { messageId: message.id, model: answer.provider });
      this.writeSseEvent(res, 'chunk', { text: answer.answer });
      this.writeSseEvent(res, 'citations', { citations: answer.citations });
      this.writeSseEvent(res, 'done', {
        messageId: message.id,
        grounded: answer.grounded,
        totalTokens,
        latencyMs,
      });
    } catch (err) {
      this.logFailure(err, discussionId);
      this.writeSseEvent(res, 'error', {
        code: ErrorCode.ALL_PROVIDERS_FAILED,
        msg: 'Asisten sedang tidak bisa dihubungi. Pertanyaanmu tersimpan dan akan dijawab begitu layanan pulih.',
      });
    } finally {
      res.end();
    }
  }

  /**
   * Calls ai-service and returns its parsed answer plus the round-trip time.
   * Each failure mode becomes a distinct `AiServiceError` reason so the caller
   * can log them apart. The shared secret is never put into any thrown or
   * logged message.
   */
  private async askAiService(payload: unknown): Promise<{ answer: AiAnswer; latencyMs: number }> {
    // AI_SERVICE_BASE_URL is configured with a trailing slash; leaving it in
    // builds `//internal/rag/answer`, which the service answers with 404.
    const baseUrl = (process.env.AI_SERVICE_BASE_URL ?? '').replace(/\/+$/, '');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), AI_TIMEOUT_MS);
    const startedAt = Date.now();

    try {
      const upstream = await fetch(`${baseUrl}/internal/rag/answer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.AI_SERVICE_SHARED_SECRET ?? ''}`,
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (upstream.status === 401) {
        throw new AiServiceError(
          'UNAUTHORIZED',
          'ai-service rejected our shared secret (401) -- a deployment/config fault on our side, not a user error.',
        );
      }
      if (upstream.status === 503) {
        throw new AiServiceError(
          'PROVIDERS_FAILED',
          'ai-service responded 503: all LLM providers failed.',
        );
      }
      if (!upstream.ok) {
        throw new AiServiceError('BAD_STATUS', `ai-service responded ${upstream.status}.`);
      }

      const answer = (await upstream.json()) as AiAnswer;
      return { answer, latencyMs: Date.now() - startedAt };
    } catch (err) {
      if (err instanceof AiServiceError) throw err;
      if (err instanceof Error && err.name === 'AbortError') {
        throw new AiServiceError('TIMEOUT', `ai-service did not answer within ${AI_TIMEOUT_MS}ms.`);
      }
      throw new AiServiceError(
        'NETWORK',
        `Could not reach ai-service: ${err instanceof Error ? err.message : String(err)}`,
      );
    } finally {
      clearTimeout(timer);
    }
  }

  /** One log line per reason, so a wrong secret is never mistaken for a dead provider. */
  private logFailure(err: unknown, discussionId: string) {
    const reason = err instanceof AiServiceError ? err.reason : 'UNKNOWN';
    const detail = err instanceof Error ? err.message : String(err);
    const line = `discussion=${discussionId} reason=${reason}: ${detail}`;

    // UNAUTHORIZED / BAD_STATUS / UNKNOWN mean we shipped something wrong and
    // need to act; the rest are upstream conditions we can only wait out.
    if (reason === 'UNAUTHORIZED' || reason === 'BAD_STATUS' || reason === 'UNKNOWN') {
      this.logger.error(line);
    } else {
      this.logger.warn(line);
    }
  }

  /** ai-service sends `total_tokens`; fall back to summing the halves if it ever stops. */
  private totalTokens(usage: AiAnswer['usage']): number | undefined {
    if (typeof usage?.total_tokens === 'number') return usage.total_tokens;
    if (typeof usage?.prompt_tokens === 'number' && typeof usage?.completion_tokens === 'number') {
      return usage.prompt_tokens + usage.completion_tokens;
    }
    return undefined;
  }

  private writeSseEvent(res: Response, event: string, data: unknown) {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  }
}
