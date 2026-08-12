import { createHash, randomBytes } from 'crypto';

/** Opaque refresh tokens are random, not JWTs — only their SHA-256 hash is stored (RefreshToken.tokenHash), so a DB leak doesn't hand out usable tokens. */
export function generateOpaqueToken(): string {
  return randomBytes(48).toString('base64url');
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function msFromNow(ms: number): Date {
  return new Date(Date.now() + ms);
}

export const ACCESS_TOKEN_TTL_SECONDS = 3600; // 1 jam, per PRD.md section 6.3
export const REFRESH_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 hari
export const PASSWORD_RESET_TTL_MS = 60 * 60 * 1000; // 1 jam
