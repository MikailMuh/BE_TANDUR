# TANDUR Backend (NestJS)

API server implementing `SourceOfTruth/API_DOCS.md` in full (all sections 1-7).
See root `README.md` for the full monorepo layout.

## Setup

```bash
cp .env.example .env      # fill in SUPABASE_SERVICE_ROLE_KEY, DB password, JWT secrets, etc — never commit this file
npm install
npx prisma generate
npx prisma migrate dev --name init   # requires a real DATABASE_URL — creates the first migration
psql "$DIRECT_URL" -f prisma/rls.sql # apply RLS policies — see that file's header for an important caveat
npm run prisma:seed                  # onboarding content, commodity info, demo curriculum, badges
npm run start:dev
```

Swagger UI: `http://localhost:3000/api/docs` (dev only, disabled when `NODE_ENV=production`).
Health check: `GET /api/health`.

## Folder structure

```
src/
  common/
    constants/        error-codes.ts (Lampiran C), rate-limits.ts (Lampiran B)
    decorators/        @Public, @Roles, @CurrentUser, @RawResponse (SSE routes)
    dto/               Envelope<T>, CursorPage<T> shared response shapes
    filters/           ValidationExceptionFilter, HttpExceptionFilter
    guards/            JwtAuthGuard, RolesGuard
    interceptors/       ResponseEnvelopeInterceptor, IdempotencyInterceptor
    interfaces/         AuthenticatedUser
    mailer/            MailerService (stub — logs instead of sending)
    storage/           StorageService (Supabase Storage)
    utils/             pagination (cursor-based, per API_DOCS.md "Paginasi")
  prisma/              PrismaService (global module)
  modules/
    health/            GET /api/health
    auth/               signup/signin/google/refresh/forgot-reset/logout
    users/ onboarding/  profile, avatar, devices, account deletion
    learning/           peta, level, unit, lesson, latihan, kuis, ujian akhir
    gamification/       XP, nyawa, runtutan, lencana, streak-freeze cron
    plants/ scans/ vision/  tanaman, pindai, manifest model
    discussions/        SSE streaming + ai-service RAG proxy contract
    community/          Warung Tani: pertanyaan, balasan berjenjang, suara
    notifications/      daftar, tandai dibaca, preferensi
    admin/              kurasi konten, moderasi, model, RAG docs, metrik
  app.module.ts
  main.ts
prisma/
  schema.prisma         full data model derived from API_DOCS.md + PRD.md section 5
  rls.sql                Row-Level Security policies (manual — see file header)
  seed.ts                reference + demo content
test/
  rls/                  RLS policy tests (skipped unless RLS_TEST_DATABASE_URL is set)
```

## Conventions this codebase enforces (see `SourceOfTruth/API_DOCS.md` "Konvensi")

- **Response envelope** — every handler return value is wrapped `{ msg, data }`
  automatically by `ResponseEnvelopeInterceptor`. Just `return theData` from a
  controller method; don't wrap it yourself unless you need a custom `msg`
  (return `{ msg: '...', data: theData }` and the interceptor passes it through).
  SSE routes (`@RawResponse()`) skip this — see `discussions.controller.ts`.
- **Validation errors** — `class-validator` failures on DTOs are rendered as
  `{ msg: { field: ["message"] } }` by `ValidationExceptionFilter` automatically.
- **Idempotency** — `IdempotencyInterceptor` is global and rejects any
  POST/PATCH/PUT/DELETE missing a UUID-v4 `Idempotency-Key` header, replaying
  the stored response for a key seen in the last 24h. Nothing to do per-module.
- **Auth** — `JwtAuthGuard` is global; mark public routes with `@Public()`.
  Role-gate admin routes with `@Roles(Role.ADMIN)`.
- **Pagination** — use `clampLimit()` + `toCursorPage()` from
  `common/utils/pagination.ts` for any list endpoint using the cursor scheme.
- **Rate limiting** — global default is 120 req/min/user (Lampiran B "Umum").
  Tighter per-route limits (auth, uploads, question/reply/vote creation) are
  applied via `@Throttle()` using the presets in `common/constants/rate-limits.ts`.
  Daily-window quotas (scan saves, discussion messages) are enforced as
  explicit counters in their owning service instead, since a 24h window
  doesn't fit `ThrottlerGuard`'s model well.
- **Row-Level Security** — `prisma/rls.sql` has real policies for every
  user-owned table, but read its header before applying: this backend issues
  its own JWTs rather than proxying Supabase Auth sessions, so `auth.uid()`
  (what RLS policies check) does not recognize our tokens for the handful of
  direct-to-Supabase reads API_DOCS.md's Lampiran A describes. The backend's
  own service-layer `{ userId }` scoping (present throughout every module) is
  what actually authorizes its own endpoints; RLS here is defense-in-depth
  plus the Lampiran A surface once that architecture question is resolved.

## Testing

- `npm test` — unit tests, mocked Prisma, no database needed (this is what CI
  runs on every push/PR).
- `npm run test:e2e` — full app + RLS policy tests. The RLS suite
  (`test/rls/`) auto-skips unless `RLS_TEST_DATABASE_URL` is set; CI's
  `rls-policy-test` job spins up a real Postgres service container for it.
- `npm run lint` / `npm run format` — ESLint + Prettier.

## Known follow-ups (flagged throughout the code, collected here)

- **BullMQ/Redis wiring** — `ClassifyJob` (vision fallback), RAG document
  indexing, and notification-producing events are all written to the DB but
  not yet enqueued to a worker; needs `REDIS_URL` (Upstash) filled in and the
  actual `@nestjs/bullmq` queue/processor pairs.
- **ai-service** — scaffolded with its interface contract (`../ai-service/README.md`)
  but unimplemented; `discussions.service.ts` already handles it being down.
- **Real transactional email** — `MailerService` logs instead of sending.
- **Community similarity search** — shared-word-overlap approximation, not
  real `pg_trgm`/embedding-based similarity.
- **Auth vs. Supabase Auth** — see the RLS section above; this is the one
  architectural decision genuinely worth a team conversation rather than a
  unilateral code choice.
