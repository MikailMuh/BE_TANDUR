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
exports.AdminLlmService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let AdminLlmService = class AdminLlmService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getUsage(from, to) {
        const dateFilter = {
            ...(from ? { gte: new Date(from) } : {}),
            ...(to ? { lte: new Date(to) } : {}),
        };
        const logs = await this.prisma.llmCallLog.findMany({
            where: from || to ? { createdAt: dateFilter } : {},
        });
        const byProvider = new Map();
        for (const log of logs) {
            const entry = byProvider.get(log.provider) ?? {
                calls: 0,
                successes: 0,
                latencySum: 0,
                costIdr: 0,
            };
            entry.calls += 1;
            if (log.success)
                entry.successes += 1;
            entry.latencySum += log.latencyMs ?? 0;
            entry.costIdr += log.costIdr;
            byProvider.set(log.provider, entry);
        }
        const totalCitations = 0;
        return {
            msg: 'Pemakaian LLM',
            data: {
                totalCalls: logs.length,
                totalCostIdr: logs.reduce((sum, l) => sum + l.costIdr, 0),
                byProvider: [...byProvider.entries()].map(([provider, e]) => ({
                    provider,
                    calls: e.calls,
                    successRate: e.calls ? Math.round((e.successes / e.calls) * 100) / 100 : 0,
                    avgLatencyMs: e.calls ? Math.round(e.latencySum / e.calls) : 0,
                    costIdr: e.costIdr,
                })),
                avgCitationsPerAnswer: totalCitations,
                helpfulRate: await this.getHelpfulRate(),
            },
        };
    }
    async updateProvider(providerId, dto) {
        const existing = await this.prisma.llmProvider.findUnique({ where: { id: providerId } });
        if (!existing)
            throw new common_1.NotFoundException({ msg: 'Provider tidak ditemukan.' });
        const updated = await this.prisma.llmProvider.update({ where: { id: providerId }, data: dto });
        return {
            msg: 'Konfigurasi diperbarui',
            data: {
                providerId: updated.id,
                provider: updated.provider,
                priorityOrder: updated.priorityOrder,
                isActive: updated.isActive,
            },
        };
    }
    async getHelpfulRate() {
        const [helpful, total] = await Promise.all([
            this.prisma.message.count({ where: { role: 'ASSISTANT', helpful: true } }),
            this.prisma.message.count({ where: { role: 'ASSISTANT', helpful: { not: null } } }),
        ]);
        return total ? Math.round((helpful / total) * 100) / 100 : 0;
    }
};
exports.AdminLlmService = AdminLlmService;
exports.AdminLlmService = AdminLlmService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AdminLlmService);
//# sourceMappingURL=admin-llm.service.js.map