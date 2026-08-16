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
Object.defineProperty(exports, "__esModule", { value: true });
exports.DiscussionsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const plant_phase_util_1 = require("../plants/plant-phase.util");
const error_codes_1 = require("../../common/constants/error-codes");
const DAILY_QUOTA = 15;
const SUGGESTED_PROMPTS = ['Bisa menular ke tanaman lain?', 'Berapa lama sampai pulih?'];
let DiscussionsService = class DiscussionsService {
    constructor(prisma) {
        this.prisma = prisma;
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
        const recentScans = await this.prisma.scan.findMany({
            where: { plantId: discussion.scan.plantId, status: 'DONE' },
            orderBy: { createdAt: 'desc' },
            take: 10,
        });
        const payload = {
            commodity: discussion.scan.plant.commodity,
            daysAfterPlanting: (0, plant_phase_util_1.daysAfterPlanting)(discussion.scan.plant.plantedAt, discussion.scan.capturedAt),
            diagnosis: predictions[0]?.label ?? null,
            confidence: predictions[0]?.confidence ?? null,
            recentScans: recentScans.map((s) => ({
                label: s.predictions[0]?.label,
                confidence: s.predictions[0]?.confidence,
                daysAfterPlanting: (0, plant_phase_util_1.daysAfterPlanting)(discussion.scan.plant.plantedAt, s.capturedAt),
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
        }
        catch {
            this.writeSseEvent(res, 'error', {
                code: 'ALL_PROVIDERS_FAILED',
                msg: 'Asisten sedang tidak bisa dihubungi. Pertanyaanmu tersimpan dan akan dijawab begitu layanan pulih.',
            });
        }
        finally {
            res.end();
        }
    }
    async pipeSseAndAccumulate(body, res) {
        const reader = body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let content = '';
        let citations = null;
        let suggestions = [];
        let model;
        let totalTokens;
        let latencyMs;
        for (;;) {
            const { done, value } = await reader.read();
            if (done)
                break;
            const text = decoder.decode(value, { stream: true });
            buffer += text;
            res.write(text);
            let sepIdx;
            while ((sepIdx = buffer.indexOf('\n\n')) !== -1) {
                const block = buffer.slice(0, sepIdx);
                buffer = buffer.slice(sepIdx + 2);
                const parsed = this.parseSseBlock(block);
                if (!parsed)
                    continue;
                if (parsed.event === 'chunk' && typeof parsed.data.text === 'string')
                    content += parsed.data.text;
                else if (parsed.event === 'citations')
                    citations = parsed.data.citations ?? null;
                else if (parsed.event === 'suggestions')
                    suggestions = parsed.data.prompts ?? [];
                else if (parsed.event === 'start')
                    model = parsed.data.model;
                else if (parsed.event === 'done') {
                    totalTokens = parsed.data.totalTokens;
                    latencyMs = parsed.data.latencyMs;
                }
            }
        }
        return { content, citations, suggestions, model, totalTokens, latencyMs };
    }
    parseSseBlock(block) {
        let event = 'message';
        let dataLine = '';
        for (const line of block.split('\n')) {
            if (line.startsWith('event:'))
                event = line.slice(6).trim();
            else if (line.startsWith('data:'))
                dataLine += line.slice(5).trim();
        }
        if (!dataLine)
            return null;
        try {
            return { event, data: JSON.parse(dataLine) };
        }
        catch {
            return null;
        }
    }
    writeSseEvent(res, event, data) {
        res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    }
};
exports.DiscussionsService = DiscussionsService;
exports.DiscussionsService = DiscussionsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], DiscussionsService);
//# sourceMappingURL=discussions.service.js.map