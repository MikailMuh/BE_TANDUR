/**
 * Display metadata for CV labels, keyed by the raw model label. Placeholder
 * content for labels that appear in API_DOCS.md examples — the real set (all
 * labels per commodity, sourced from agronomy content) is authored via the
 * admin panel's knowledge base (Slice 9) once that exists.
 */
export const LABEL_INFO: Record<string, { displayName: string; alias?: string; summary: string }> =
  {
    SEHAT: {
      displayName: 'Sehat',
      summary: 'Tidak ada tanda penyakit atau kekurangan hara yang terlihat.',
    },
    ANTRAKNOSA: {
      displayName: 'Antraknosa',
      alias: 'patek',
      summary: 'Bercak cekung kecokelatan di buah, tepinya lebih gelap.',
    },
    BERCAK_DAUN_CERCOSPORA: {
      displayName: 'Bercak Daun Cercospora',
      summary: 'Bercak bulat kecokelatan dengan tepi kekuningan pada daun.',
    },
    LAYU_FUSARIUM: {
      displayName: 'Layu Fusarium',
      summary: 'Tanaman layu mendadak, jaringan batang menghitam.',
    },
    KUTU_KEBUL: {
      displayName: 'Kutu Kebul',
      summary: 'Serangga kecil putih di bawah daun, menyebabkan daun menguning.',
    },
    TRIPS: { displayName: 'Trips', summary: 'Hama sangat kecil, daun muda keriting ke atas.' },
    VIRUS_KUNING_KERITING: {
      displayName: 'Virus Kuning Keriting',
      summary: 'Daun menguning dan keriting, ditularkan kutu kebul.',
    },
    DEFISIENSI_N: {
      displayName: 'Defisiensi Nitrogen',
      summary: 'Daun tua menguning merata dari bawah.',
    },
    DEFISIENSI_K: {
      displayName: 'Defisiensi Kalium',
      summary: 'Tepi daun tua menguning dan mengering.',
    },
    TIDAK_TERIDENTIFIKASI: {
      displayName: 'Tidak Teridentifikasi',
      summary: 'Model tidak mengenali gejala ini.',
    },
  };

export function labelInfo(label: string) {
  return LABEL_INFO[label] ?? { displayName: label, summary: '' };
}
