"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.phaseForDaysAfterPlanting = phaseForDaysAfterPlanting;
exports.daysAfterPlanting = daysAfterPlanting;
const CYCLE_DAYS = { CABAI: 90, TERONG: 100, PADI: 110 };
function phaseForDaysAfterPlanting(commodity, daysAfterPlanting) {
    const cycleDays = CYCLE_DAYS[commodity];
    const fraction = Math.max(0, daysAfterPlanting) / cycleDays;
    if (fraction < 0.15)
        return 'SEMAI';
    if (fraction < 0.35)
        return 'VEGETATIF';
    if (fraction < 0.55)
        return 'BERBUNGA';
    if (fraction < 0.85)
        return 'BERBUAH';
    return 'PANEN';
}
function daysAfterPlanting(plantedAt, at = new Date()) {
    const ms = at.getTime() - plantedAt.getTime();
    return Math.max(0, Math.floor(ms / (24 * 60 * 60 * 1000)));
}
//# sourceMappingURL=plant-phase.util.js.map