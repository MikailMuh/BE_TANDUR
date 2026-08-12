import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UpdateLlmProviderDto } from './dto/update-llm-provider.dto';

@Injectable()
export class AdminLlmService {
  constructor(private readonly prisma: PrismaService) {}

  async getUsage(from?: string, to?: string) {
    const dateFilter = {
      ...(from ? { gte: new Date(from) } : {}),
      ...(to ? { lte: new Date(to) } : {}),
    };
    const logs = await this.prisma.llmCallLog.findMany({
      where: from || to ? { createdAt: dateFilter } : {},
    });

    const byProvider = new Map<
      string,
      { calls: number; successes: number; latencySum: number; costIdr: number }
    >();
    for (const log of logs) {
      const entry = byProvider.get(log.provider) ?? {
        calls: 0,
        successes: 0,
        latencySum: 0,
        costIdr: 0,
      };
      entry.calls += 1;
      if (log.success) entry.successes += 1;
      entry.latencySum += log.latencyMs ?? 0;
      entry.costIdr += log.costIdr;
      byProvider.set(log.provider, entry);
    }

    const totalCitations = 0; // not tracked per-call yet; citations live on Message.citations (Slice 6), not LlmCallLog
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

  async updateProvider(providerId: string, dto: UpdateLlmProviderDto) {
    const existing = await this.prisma.llmProvider.findUnique({ where: { id: providerId } });
    if (!existing) throw new NotFoundException({ msg: 'Provider tidak ditemukan.' });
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

  private async getHelpfulRate(): Promise<number> {
    const [helpful, total] = await Promise.all([
      this.prisma.message.count({ where: { role: 'ASSISTANT', helpful: true } }),
      this.prisma.message.count({ where: { role: 'ASSISTANT', helpful: { not: null } } }),
    ]);
    return total ? Math.round((helpful / total) * 100) / 100 : 0;
  }
}
