"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LABEL_INFO = void 0;
exports.labelInfo = labelInfo;
exports.LABEL_INFO = {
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
function labelInfo(label) {
    return exports.LABEL_INFO[label] ?? { displayName: label, summary: '' };
}
//# sourceMappingURL=label-info.js.map