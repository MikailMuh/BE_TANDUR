/**
 * Display metadata for CV labels, keyed by the raw model label.
 *
 * v3.1: the Cabai model's label set was pruned from 10 to these 3 (only one
 * of six surveyed datasets was usable, and it only covered these classes —
 * see PRD.md 7.3.1 / API_DOCS_NEW.md "Ringkasan Perubahan 3.1" point A).
 * BERCAK_DAUN and VIRUS_KUNING_KERITING content below matches the canonical
 * examples in API_DOCS_NEW.md 4.2. ANTRAKNOSA is intentionally absent: it's
 * a fruit symptom no surveyed dataset covers, so it can never be a model
 * output (point B) — it still appears in Kelas Tandur content and the RAG
 * knowledge base, just never as a scan verdict. Other commodities' labels
 * get added here once their models ship (still MODEL_NOT_AVAILABLE today).
 */
export const LABEL_INFO: Record<string, { displayName: string; alias?: string; summary: string }> =
  {
    BERCAK_DAUN: {
      displayName: 'Bercak Daun',
      summary: 'Bercak bulat kecokelatan dengan tepi kekuningan pada daun.',
    },
    SEHAT: {
      displayName: 'Sehat',
      summary: 'Tidak ada tanda penyakit atau kekurangan hara yang terlihat.',
    },
    VIRUS_KUNING_KERITING: {
      displayName: 'Virus Kuning Keriting',
      alias: 'bule',
      summary: 'Daun menguning belang mengikuti tulang daun dan menggulung ke atas.',
    },
  };

export function labelInfo(label: string) {
  return LABEL_INFO[label] ?? { displayName: label, summary: '' };
}
