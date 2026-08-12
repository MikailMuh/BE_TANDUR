import { CursorPage } from '../dto/envelope.dto';
export declare const DEFAULT_PAGE_LIMIT = 20;
export declare const MAX_PAGE_LIMIT = 100;
export declare function clampLimit(limit?: number | string): number;
export declare function toCursorPage<T extends Record<string, unknown>>(rows: T[], limit: number, cursorField: keyof T): CursorPage<T>;
