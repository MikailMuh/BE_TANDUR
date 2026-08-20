export interface Envelope<T> {
    msg: string;
    data?: T;
}
export interface ValidationErrorEnvelope {
    msg: Record<string, string[]>;
}
export interface CursorPage<T> {
    items: T[];
    nextCursor: string | null;
}
