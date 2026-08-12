/**
 * Per-route throttle overrides from API_DOCS.md Lampiran B. The global
 * default (120 req/min/user, set in AppModule's ThrottlerModule.forRoot) is
 * the "Umum" row; everything else here overrides it via @Throttle() on the
 * specific handler. Daily-window quotas (scan saves, discussion messages)
 * aren't expressed as @Throttle() -- a 24h window doesn't fit ThrottlerGuard's
 * sliding-window model well at this scale, so those are enforced as explicit
 * counters in the owning service (ScansService, DiscussionsService).
 */
export const RATE_LIMITS = {
  /** 10 permintaan per menit per alamat IP */
  AUTH: { limit: 10, ttl: 60_000 },
  /** 30 per jam per pengguna */
  UPLOAD: { limit: 30, ttl: 60 * 60_000 },
  /** 5 per jam per pengguna */
  CREATE_QUESTION: { limit: 5, ttl: 60 * 60_000 },
  /** 20 per jam per pengguna */
  CREATE_REPLY: { limit: 20, ttl: 60 * 60_000 },
  /** 100 per jam per pengguna */
  VOTE: { limit: 100, ttl: 60 * 60_000 },
} as const;
