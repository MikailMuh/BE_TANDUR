"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MAX_PAGE_LIMIT = exports.DEFAULT_PAGE_LIMIT = void 0;
exports.clampLimit = clampLimit;
exports.toCursorPage = toCursorPage;
exports.DEFAULT_PAGE_LIMIT = 20;
exports.MAX_PAGE_LIMIT = 100;
function clampLimit(limit) {
    const parsed = typeof limit === 'string' ? parseInt(limit, 10) : limit;
    if (!parsed || Number.isNaN(parsed) || parsed <= 0)
        return exports.DEFAULT_PAGE_LIMIT;
    return Math.min(parsed, exports.MAX_PAGE_LIMIT);
}
function toCursorPage(rows, limit, cursorField) {
    const hasMore = rows.length > limit;
    const items = hasMore ? rows.slice(0, limit) : rows;
    const last = items[items.length - 1];
    const nextCursor = hasMore && last ? toIsoCursor(last[cursorField]) : null;
    return { items, nextCursor };
}
function toIsoCursor(value) {
    return value instanceof Date ? value.toISOString() : String(value);
}
//# sourceMappingURL=pagination.js.map