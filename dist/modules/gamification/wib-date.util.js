"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.wibDateString = wibDateString;
exports.addDaysToWibDateString = addDaysToWibDateString;
const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;
function wibDateString(date = new Date()) {
    const shifted = new Date(date.getTime() + WIB_OFFSET_MS);
    return shifted.toISOString().slice(0, 10);
}
function addDaysToWibDateString(dateStr, days) {
    const d = new Date(`${dateStr}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
}
//# sourceMappingURL=wib-date.util.js.map