import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CompleteOnboardingDto } from './dto/complete-onboarding.dto';

@Injectable()
export class OnboardingService {
  constructor(private readonly prisma: PrismaService) {}

  async getContent() {
    const [slides, commodities] = await Promise.all([
      this.prisma.onboardingSlide.findMany({ orderBy: { order: 'asc' } }),
      this.prisma.commodityInfo.findMany(),
    ]);
    return { msg: 'Konten perkenalan', data: { slides, commodities } };
  }

  async complete(userId: string, dto: CompleteOnboardingDto) {
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        commodities: dto.commodities,
        hasFarmed: dto.hasFarmed,
        district: dto.district,
        province: dto.province,
        onboardedAt: new Date(),
      },
    });

    // First level of the first chosen commodity — the "belum pernah menanam"
    // path from PRD.md US-00 ("mengarahkan ke Level 1 komoditas pilihan").
    const suggestedLevel = await this.prisma.level.findFirst({
      where: { commodity: dto.commodities[0] },
      orderBy: { order: 'asc' },
    });

    const startRoute = dto.hasFarmed ? '/periksa/tanaman' : '/kelas';
    return {
      msg: 'Preferensi tersimpan',
      data: { startRoute, suggestedLevelId: suggestedLevel?.id ?? null },
    };
  }
}
