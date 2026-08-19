"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var DiscussionsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DiscussionsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const plant_phase_util_1 = require("../plants/plant-phase.util");
const error_codes_1 = require("../../common/constants/error-codes");
const DAILY_QUOTA = 15;
const SUGGESTED_PROMPTS = ['Bisa menular ke tanaman lain?', 'Berapa lama sampai pulih?'];
const AI_TIMEOUT_MS = 60_000;
class AiServiceError extends Error {
    constructor(reason, message) {
        super(message);
        this.reason = reason;
        this.name = 'AiServiceError';
    }
}
let DiscussionsService = DiscussionsService_1 = class DiscussionsService {
    constructor(prisma) {
        this.prisma = prisma;
        this.logger = new common_1.Logger(DiscussionsService_1.name);
    }
    async start(userId, scanId) {
        const scan = await this.prisma.scan.findFirst({
            where: { id: scanId, userId },
            include: { plant: true, discussion: true },
        });
        if (!scan)
            throw new common_1.NotFoundException({ msg: 'Pindai tidak ditemukan.' });
        if (scan.discussion) {
            throw new common_1.ConflictException({
                msg: 'Pindai ini sudah punya diskusi.',
                data: { discussionId: scan.discussion.id },
            });
        }
        const discussion = await this.prisma.discussion.create({ data: { scanId, userId } });
        const predictions = scan.predictions;
        const primary = predictions[0];
        return {
            msg: 'Diskusi dibuat',
            data: {
                discussionId: discussion.id,
                scanId,
                context: {
                    commodity: scan.plant.commodity,
                    daysAfterPlanting: (0, plant_phase_util_1.daysAfterPlanting)(scan.plant.plantedAt, scan.capturedAt),
                    diagnosis: primary?.label ?? null,
                    confidence: primary?.confidence ?? null,
                },
                suggestedPrompts: SUGGESTED_PROMPTS,
            },
        };
    }
    async getDiscussion(userId, id) {
        const discussion = await this.prisma.discussion.findFirst({
            where: { id, userId },
            include: { messages: { orderBy: { createdAt: 'asc' } } },
        });
        if (!discussion)
            throw new common_1.NotFoundException({ msg: 'Diskusi tidak ditemukan.' });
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
                    grounded: m.grounded,
                    helpful: m.helpful,
                    createdAt: m.createdAt,
                })),
            },
        };
    }
    async rateMessage(userId, messageId, helpful) {
        const message = await this.prisma.message.findFirst({
            where: { id: messageId, discussion: { userId } },
        });
        if (!message)
            throw new common_1.NotFoundException({ msg: 'Pesan tidak ditemukan.' });
        await this.prisma.message.update({ where: { id: messageId }, data: { helpful } });
        return { msg: 'Terima kasih atas penilaiannya.' };
    }
    async getQuota(userId) {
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
    async countUsedToday(userId) {
        const startOfDay = new Date();
        startOfDay.setUTCHours(0, 0, 0, 0);
        return this.prisma.message.count({
            where: { role: 'USER', discussion: { userId }, createdAt: { gte: startOfDay } },
        });
    }
    async streamMessage(res, userId, discussionId, content) {
        const discussion = await this.prisma.discussion.findFirst({
            where: { id: discussionId, userId },
            include: { scan: { include: { plant: true } } },
        });
        if (!discussion)
            throw new common_1.NotFoundException({ msg: 'Diskusi tidak ditemukan.' });
        const usedToday = await this.countUsedToday(userId);
        if (usedToday >= DAILY_QUOTA) {
            throw new common_1.ForbiddenException({
                msg: `Kuota diskusi harian habis (${DAILY_QUOTA}/${DAILY_QUOTA}). Coba lagi besok.`,
                code: error_codes_1.ErrorCode.QUOTA_EXCEEDED,
            });
        }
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
        const predictions = discussion.scan.predictions;
        const payload = {
            question: content,
            commodity: discussion.scan.plant.commodity,
            scanLabel: predictions[0]?.label ?? null,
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
        }
        catch (err) {
            this.logFailure(err, discussionId);
            this.writeSseEvent(res, 'error', {
                code: error_codes_1.ErrorCode.ALL_PROVIDERS_FAILED,
                msg: 'Asisten sedang tidak bisa dihubungi. Pertanyaanmu tersimpan dan akan dijawab begitu layanan pulih.',
            });
        }
        finally {
            res.end();
        }
    }
    async askAiService(payload) {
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
                throw new AiServiceError('UNAUTHORIZED', 'ai-service rejected our shared secret (401) -- a deployment/config fault on our side, not a user error.');
            }
            if (upstream.status === 503) {
                throw new AiServiceError('PROVIDERS_FAILED', 'ai-service responded 503: all LLM providers failed.');
            }
            if (!upstream.ok) {
                throw new AiServiceError('BAD_STATUS', `ai-service responded ${upstream.status}.`);
            }
            const answer = (await upstream.json());
            return { answer, latencyMs: Date.now() - startedAt };
        }
        catch (err) {
            if (err instanceof AiServiceError)
                throw err;
            if (err instanceof Error && err.name === 'AbortError') {
                throw new AiServiceError('TIMEOUT', `ai-service did not answer within ${AI_TIMEOUT_MS}ms.`);
            }
            throw new AiServiceError('NETWORK', `Could not reach ai-service: ${err instanceof Error ? err.message : String(err)}`);
        }
        finally {
            clearTimeout(timer);
        }
    }
    logFailure(err, discussionId) {
        const reason = err instanceof AiServiceError ? err.reason : 'UNKNOWN';
        const detail = err instanceof Error ? err.message : String(err);
        const line = `discussion=${discussionId} reason=${reason}: ${detail}`;
        if (reason === 'UNAUTHORIZED' || reason === 'BAD_STATUS' || reason === 'UNKNOWN') {
            this.logger.error(line);
        }
        else {
            this.logger.warn(line);
        }
    }
    totalTokens(usage) {
        if (typeof usage?.total_tokens === 'number')
            return usage.total_tokens;
        if (typeof usage?.prompt_tokens === 'number' && typeof usage?.completion_tokens === 'number') {
            return usage.prompt_tokens + usage.completion_tokens;
        }
        return undefined;
    }
    writeSseEvent(res, event, data) {
        res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    }
};
exports.DiscussionsService = DiscussionsService;
exports.DiscussionsService = DiscussionsService = DiscussionsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], DiscussionsService);
//# sourceMappingURL=discussions.service.js.map