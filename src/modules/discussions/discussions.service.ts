import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Response } from 'express';
import { PrismaService } from '../../prisma/prisma.service';
import { daysAfterPlanting } from '../plants/plant-phase.util';
import { ErrorCode } from '../../common/constants/error-codes';

const DAILY_QUOTA = 15; // API_DOCS.md section 4.3 + Lampiran B
const SUGGESTED_PROMPTS = ['Bisa menular ke tanaman lain?', 'Berapa lama sampai pulih?'];

@Injectable()
export class DiscussionsService {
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
   * Proxies a streamed answer from ai-service (see ai-service/README.md for
   * the exact SSE contract this mirrors) straight through to the client
   * byte-for-byte, while also accumulating it to persist as a Message row
   * once the `done` event arrives. On any failure reaching ai-service (not
   * yet deployed in dev, network error, non-2xx), emits the documented
   * ALL_PROVIDERS_FAILED fallback event instead of leaving the connection
   * hanging. Controller calls this with @RawResponse() so envelope/
   * idempotency interceptors don't touch the raw `res` stream.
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

    // Team item #2 (API_DOCS_NEW.md "Yang belum bisa diselesaikan"): fetched
    // BEFORE the new user message is inserted, so this is genuinely the six
    // prior messages, not including the question being asked right now.
    // Without this, follow-ups like "berapa lama sampai pulih?" -- which our
    // own suggestedPrompts encourage -- lose all context on ai-service's side.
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
    const recentScans = await this.prisma.scan.findMany({
      where: { plantId: discussion.scan.plantId, status: 'DONE' },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    const payload = {
      commodity: discussion.scan.plant.commodity,
      daysAfterPlanting: daysAfterPlanting(
        discussion.scan.plant.plantedAt,
        discussion.scan.capturedAt,
      ),
      diagnosis: predictions[0]?.label ?? null,
      confidence: predictions[0]?.confidence ?? null,
      // Bonus item (pesanDariTeam.md): this was called scanHistory30d but the
      // query below has no date filter -- it's the last 10 scans, not a 30-day
      // window. Renamed to match reality and PRD.md 7.4 ("10 pindai terakhir").
      recentScans: recentScans.map((s) => ({
        label: (s.predictions as { label: string }[])[0]?.label,
        confidence: (s.predictions as { label: string; confidence: number }[])[0]?.confidence,
        daysAfterPlanting: daysAfterPlanting(discussion.scan.plant.plantedAt, s.capturedAt),
      })),
      history: history.map((m) => ({ role: m.role, content: m.content })),
      question: content,
    };

    try {
      const upstream = await fetch(`${process.env.AI_SERVICE_BASE_URL}/internal/rag/answer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.AI_SERVICE_SHARED_SECRET ?? ''}`,
        },
        body: JSON.stringify(payload),
      });
      if (!upstream.ok || !upstream.body)
        throw new Error(`ai-service responded ${upstream.status}`);

      const acc = await this.pipeSseAndAccumulate(upstream.body, res);
      if (acc.content) {
        await this.prisma.message.create({
          data: {
            discussionId,
            role: 'ASSISTANT',
            content: acc.content,
            citations: acc.citations ?? undefined,
            suggestedPrompts: acc.suggestions,
            model: acc.model,
            totalTokens: acc.totalTokens,
            latencyMs: acc.latencyMs,
          },
        });
      }
    } catch {
      this.writeSseEvent(res, 'error', {
        code: 'ALL_PROVIDERS_FAILED',
        msg: 'Asisten sedang tidak bisa dihubungi. Pertanyaanmu tersimpan dan akan dijawab begitu layanan pulih.',
      });
    } finally {
      res.end();
    }
  }

  /** Reads the upstream SSE body, forwarding every chunk verbatim to `res` while accumulating `chunk`/`citations`/`suggestions`/`done` payloads for persistence. */
  private async pipeSseAndAccumulate(body: ReadableStream<Uint8Array>, res: Response) {
    const reader = body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let content = '';
    let citations: unknown = null;
    let suggestions: string[] = [];
    let model: string | undefined;
    let totalTokens: number | undefined;
    let latencyMs: number | undefined;

    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      const text = decoder.decode(value, { stream: true });
      buffer += text;
      res.write(text);

      let sepIdx: number;
      while ((sepIdx = buffer.indexOf('\n\n')) !== -1) {
        const block = buffer.slice(0, sepIdx);
        buffer = buffer.slice(sepIdx + 2);
        const parsed = this.parseSseBlock(block);
        if (!parsed) continue;
        if (parsed.event === 'chunk' && typeof parsed.data.text === 'string')
          content += parsed.data.text;
        else if (parsed.event === 'citations') citations = parsed.data.citations ?? null;
        else if (parsed.event === 'suggestions')
          suggestions = (parsed.data.prompts as string[]) ?? [];
        else if (parsed.event === 'start') model = parsed.data.model as string | undefined;
        else if (parsed.event === 'done') {
          totalTokens = parsed.data.totalTokens as number | undefined;
          latencyMs = parsed.data.latencyMs as number | undefined;
        }
      }
    }

    return { content, citations, suggestions, model, totalTokens, latencyMs };
  }

  private parseSseBlock(block: string): { event: string; data: Record<string, unknown> } | null {
    let event = 'message';
    let dataLine = '';
    for (const line of block.split('\n')) {
      if (line.startsWith('event:')) event = line.slice(6).trim();
      else if (line.startsWith('data:')) dataLine += line.slice(5).trim();
    }
    if (!dataLine) return null;
    try {
      return { event, data: JSON.parse(dataLine) as Record<string, unknown> };
    } catch {
      return null;
    }
  }

  private writeSseEvent(res: Response, event: string, data: unknown) {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  }
}
