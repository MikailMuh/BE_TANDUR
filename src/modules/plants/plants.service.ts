import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PlantStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { GamificationService } from '../gamification/gamification.service';
import { CreatePlantDto } from './dto/create-plant.dto';
import { UpdatePlantDto } from './dto/update-plant.dto';
import { EndPlantDto } from './dto/end-plant.dto';
import { daysAfterPlanting, phaseForDaysAfterPlanting } from './plant-phase.util';

const REPEATED_DIAGNOSIS_WINDOW_DAYS = 14;

@Injectable()
export class PlantsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly gamification: GamificationService,
  ) {}

  async create(userId: string, dto: CreatePlantDto) {
    const plantedAt = new Date(dto.plantedAt);
    if (plantedAt > new Date()) {
      throw new BadRequestException({
        msg: { plantedAt: ['Tanggal tanam tidak boleh di masa depan.'] },
      });
    }

    const plant = await this.prisma.plant.create({
      data: {
        userId,
        commodity: dto.commodity,
        nickname: dto.nickname,
        unitCount: dto.unitCount,
        unitType: dto.unitType,
        plantedAt,
        variety: dto.variety,
      },
    });

    const dap = daysAfterPlanting(plant.plantedAt);
    return {
      msg: 'Tanaman didaftarkan',
      data: {
        plantId: plant.id,
        nickname: plant.nickname,
        commodity: plant.commodity,
        daysAfterPlanting: dap,
        phase: phaseForDaysAfterPlanting(plant.commodity, dap),
        status: plant.status,
      },
    };
  }

  async findMine(userId: string, status?: PlantStatus) {
    const plants = await this.prisma.plant.findMany({
      where: { userId, ...(status ? { status } : {}) },
      orderBy: { createdAt: 'desc' },
      include: { scans: { orderBy: { createdAt: 'desc' }, take: 1 } },
    });

    const data = await Promise.all(
      plants.map(async (p) => {
        const dap = daysAfterPlanting(p.plantedAt);
        const scanCount = await this.prisma.scan.count({ where: { plantId: p.id } });
        const lastScan = p.scans[0];
        const primary = lastScan?.predictions as { label: string; confidence: number }[] | null;
        return {
          plantId: p.id,
          nickname: p.nickname,
          commodity: p.commodity,
          daysAfterPlanting: dap,
          phase: phaseForDaysAfterPlanting(p.commodity, dap),
          unitCount: p.unitCount,
          unitType: p.unitType,
          lastScanAt: lastScan?.createdAt ?? null,
          lastDiagnosis: primary?.[0]?.label ?? null,
          scanCount,
          status: p.status,
        };
      }),
    );
    return { msg: 'Tanaman saya', data };
  }

  async findOneOrThrow(userId: string, plantId: string) {
    const plant = await this.prisma.plant.findFirst({ where: { id: plantId, userId } });
    if (!plant) throw new NotFoundException({ msg: 'Tanaman tidak ditemukan.' });
    return plant;
  }

  async getDetail(userId: string, plantId: string) {
    const plant = await this.findOneOrThrow(userId, plantId);
    const dap = daysAfterPlanting(plant.plantedAt);
    const patterns = await this.detectPatterns(plantId);

    return {
      msg: 'Tanaman ditemukan',
      data: {
        plantId: plant.id,
        nickname: plant.nickname,
        commodity: plant.commodity,
        variety: plant.variety,
        plantedAt: plant.plantedAt,
        daysAfterPlanting: dap,
        phase: phaseForDaysAfterPlanting(plant.commodity, dap),
        unitCount: plant.unitCount,
        unitType: plant.unitType,
        status: plant.status,
        patterns,
      },
    };
  }

  async update(userId: string, plantId: string, dto: UpdatePlantDto) {
    await this.findOneOrThrow(userId, plantId);
    const plant = await this.prisma.plant.update({ where: { id: plantId }, data: dto });
    return { msg: 'Tanaman diperbarui', data: { plantId: plant.id, nickname: plant.nickname } };
  }

  async end(userId: string, plantId: string, dto: EndPlantDto) {
    const plant = await this.findOneOrThrow(userId, plantId);
    if (plant.status !== 'ACTIVE') {
      throw new ForbiddenException({ msg: 'Tanaman sudah ditutup sebelumnya.' });
    }

    const endedAt = new Date(dto.endedAt);
    const totalDays = daysAfterPlanting(plant.plantedAt, endedAt);
    const scanCount = await this.prisma.scan.count({ where: { plantId } });

    await this.prisma.plant.update({
      where: { id: plantId },
      data: { status: dto.status, endedAt, endNote: dto.note },
    });

    let xpEarned = 0;
    if (dto.status === 'HARVESTED') {
      const xp = await this.gamification.awardXp(userId, 500, 'PLANT_HARVESTED', 'PLANT', plantId);
      xpEarned = 500;
      void xp;
    }

    return {
      msg: 'Tanaman ditutup',
      data: { plantId, status: dto.status, totalDays, scanCount, xpEarned },
    };
  }

  async remove(userId: string, plantId: string) {
    await this.findOneOrThrow(userId, plantId);
    await this.prisma.plant.delete({ where: { id: plantId } });
    return { msg: 'Tanaman dan seluruh riwayat pindainya dihapus.' };
  }

  /** Flags a diagnosis (by predictions[0].label) that recurs >=2x within REPEATED_DIAGNOSIS_WINDOW_DAYS -- DESAIN.md section 4.8 "penanda pola berulang". */
  private async detectPatterns(plantId: string) {
    const since = new Date(Date.now() - REPEATED_DIAGNOSIS_WINDOW_DAYS * 24 * 60 * 60 * 1000);
    const scans = await this.prisma.scan.findMany({
      where: { plantId, status: 'DONE', createdAt: { gte: since } },
      orderBy: { createdAt: 'desc' },
    });

    const countByLabel = new Map<string, number>();
    for (const scan of scans) {
      const predictions = scan.predictions as { label: string; confidence: number }[];
      const label = predictions[0]?.label;
      if (!label || label === 'SEHAT') continue;
      countByLabel.set(label, (countByLabel.get(label) ?? 0) + 1);
    }

    return [...countByLabel.entries()]
      .filter(([, count]) => count >= 2)
      .map(([label, occurrences]) => ({
        type: 'REPEATED_DIAGNOSIS',
        label,
        occurrences,
        withinDays: REPEATED_DIAGNOSIS_WINDOW_DAYS,
        note: `Muncul ${occurrences} kali dalam ${REPEATED_DIAGNOSIS_WINDOW_DAYS} hari terakhir`,
      }));
  }
}
