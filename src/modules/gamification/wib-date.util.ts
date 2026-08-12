const WIB_OFFSET_MS = 7 * 60 * 60 * 1000; // UTC+7, no DST

/** Calendar date string (YYYY-MM-DD) in Waktu Indonesia Barat, for streak-day comparisons (PRD.md US-05). */
export function wibDateString(date: Date = new Date()): string {
  const shifted = new Date(date.getTime() + WIB_OFFSET_MS);
  return shifted.toISOString().slice(0, 10);
}

export function addDaysToWibDateString(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
