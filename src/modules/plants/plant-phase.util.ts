import { Commodity } from '@prisma/client';

const CYCLE_DAYS: Record<Commodity, number> = { CABAI: 90, TERONG: 100, PADI: 110 };

/**
 * Growth phase from Hari Setelah Tanam (days after planting), as a fraction
 * of the commodity's total cycle (PRD.md section 1 table). Exact day-range
 * boundaries per commodity aren't specified anywhere in SourceOfTruth/ yet --
 * this is a reasonable generic curve (nursery -> vegetative -> flowering ->
 * fruiting -> harvest) that matches the one documented example (Cabai HST 42
 * -> "BERBUNGA", 42/90 = 47%). Flag for the agronomy content team to replace
 * with real per-commodity boundaries once available.
 */
export function phaseForDaysAfterPlanting(commodity: Commodity, daysAfterPlanting: number): string {
  const cycleDays = CYCLE_DAYS[commodity];
  const fraction = Math.max(0, daysAfterPlanting) / cycleDays;
  if (fraction < 0.15) return 'SEMAI';
  if (fraction < 0.35) return 'VEGETATIF';
  if (fraction < 0.55) return 'BERBUNGA';
  if (fraction < 0.85) return 'BERBUAH';
  return 'PANEN';
}

export function daysAfterPlanting(plantedAt: Date, at: Date = new Date()): number {
  const ms = at.getTime() - plantedAt.getTime();
  return Math.max(0, Math.floor(ms / (24 * 60 * 60 * 1000)));
}
