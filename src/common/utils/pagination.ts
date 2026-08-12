import { CursorPage } from '../dto/envelope.dto';

export const DEFAULT_PAGE_LIMIT = 20;
export const MAX_PAGE_LIMIT = 100;

export function clampLimit(limit?: number | string): number {
  const parsed = typeof limit === 'string' ? parseInt(limit, 10) : limit;
  if (!parsed || Number.isNaN(parsed) || parsed <= 0) return DEFAULT_PAGE_LIMIT;
  return Math.min(parsed, MAX_PAGE_LIMIT);
}

/**
 * Builds a cursor page from a query result. Cursor is an ISO timestamp
 * (createdAt of the last item), per API_DOCS.md "Paginasi":
 *   GET /api/community/questions?limit=20&cursor=2026-08-11T03:00:00Z
 * Caller fetches `limit + 1` rows ordered by the cursor field descending;
 * this trims to `limit` and reports the next cursor only if there was a
 * next row, so callers can tell "last page" apart from "cursor points past
 * the last row that still had a same-timestamp sibling".
 */
export function toCursorPage<T extends Record<string, unknown>>(
  rows: T[],
  limit: number,
  cursorField: keyof T,
): CursorPage<T> {
  const hasMore = rows.length > limit;
  const items = hasMore ? rows.slice(0, limit) : rows;
  const last = items[items.length - 1];
  const nextCursor = hasMore && last ? toIsoCursor(last[cursorField]) : null;
  return { items, nextCursor };
}

function toIsoCursor(value: unknown): string {
  return value instanceof Date ? value.toISOString() : String(value);
}
