/**
 * Response envelope shape from API_DOCS.md "Konvensi": every response body is
 * `{ msg, data }`. `msg` is a string on success, or a field->messages map on
 * validation failure (400). Applied globally by ResponseEnvelopeInterceptor;
 * handlers just return the raw payload.
 */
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
