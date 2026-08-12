"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LABEL_INFO = void 0;
exports.labelInfo = labelInfo;
exports.LABEL_INFO = {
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
function labelInfo(label) {
    return exports.LABEL_INFO[label] ?? { displayName: label, summary: '' };
}
//# sourceMappingURL=label-info.js.map