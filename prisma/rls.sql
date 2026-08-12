-- TANDUR -- Row Level Security policies
--
-- NOT a Prisma migration (no migration history exists yet -- this repo has
-- never run `prisma migrate dev` against a real database, since no DB
-- credentials were available while scaffolding). Run this manually after the
-- baseline schema exists:
--   1. Fill in backend/.env with a real DATABASE_URL / DIRECT_URL
--   2. npx prisma migrate dev --name init
--   3. psql "$DIRECT_URL" -f prisma/rls.sql   (or paste into Supabase SQL editor)
--
-- ============================================================================
-- IMPORTANT ARCHITECTURE CAVEAT -- read before applying
-- ============================================================================
-- PRD.md section 6.3 requires "Keamanan tingkat baris aktif di seluruh tabel"
-- and API_DOCS.md's Lampiran A lists a handful of read-only endpoints mobile
-- clients may call directly against Supabase, bypassing the NestJS backend,
-- relying on Supabase's standard RLS pattern: auth.uid() reads the `sub`
-- claim from a Supabase-issued JWT set as a Postgres session variable by
-- PostgREST/GoTrue.
--
-- This backend's AuthModule (see src/modules/auth/auth.service.ts) issues its
-- OWN JWTs signed with JWT_ACCESS_SECRET, not Supabase-signed tokens. If a
-- mobile client presents one of our tokens directly to Supabase's REST API
-- for a Lampiran A endpoint, auth.uid() will NOT recognize it -- our claim
-- shape and signing key differ from what GoTrue issues. This is the same
-- deviation flagged in the Slice 1 commit message.
--
-- Until the team decides between:
--   (a) switching AuthService to issue real Supabase Auth sessions, so
--       auth.uid() works for direct-to-Supabase reads, or
--   (b) dropping Lampiran A's optimization and routing every read through
--       the backend (which already does correct per-user authorization in
--       its service layer, independent of RLS), or
--   (c) a custom Postgres function that validates our JWT format and sets an
--       equivalent session variable (non-standard, more moving parts)
-- ...the policies below are defense-in-depth for direct DB access (a leaked
-- credential, a future direct-Supabase-Storage path), NOT the primary
-- authorization mechanism. The backend's NestJS service layer (findFirst
-- with { userId } in the where-clause, throughout every module) is what
-- actually enforces per-user access today.
-- ============================================================================

-- ---- Enable RLS everywhere (fails safe: default-deny once enabled, until a
-- ---- policy explicitly grants access) ----
alter table "User" enable row level security;
alter table "RefreshToken" enable row level security;
alter table "PasswordResetToken" enable row level security;
alter table "Device" enable row level security;
alter table "Plant" enable row level security;
alter table "Scan" enable row level security;
alter table "ScanFlag" enable row level security;
alter table "Discussion" enable row level security;
alter table "Message" enable row level security;
alter table "DiscussionQuotaUsage" enable row level security;
alter table "Question" enable row level security;
alter table "Reply" enable row level security;
alter table "Vote" enable row level security;
alter table "Report" enable row level security;
alter table "Notification" enable row level security;
alter table "NotificationPreference" enable row level security;
alter table "GamificationProfile" enable row level security;
alter table "XpTransaction" enable row level security;
alter table "UserBadge" enable row level security;
alter table "LessonProgress" enable row level security;
alter table "UserUnitProgress" enable row level security;
alter table "UserLevelProgress" enable row level security;
alter table "QuizAttempt" enable row level security;
alter table "FinalTestAttempt" enable row level security;
alter table "ExerciseSubmission" enable row level security;
alter table "IdempotencyRecord" enable row level security;
-- Content tables: RLS enabled but effectively public-read (see policies below)
alter table "Level" enable row level security;
alter table "Unit" enable row level security;
alter table "Lesson" enable row level security;

-- ---- service_role bypasses RLS by default in Supabase; these policies are
-- ---- for the authenticated role only (direct-to-Supabase Lampiran A reads)
-- ---- and use auth.uid() per the caveat above ----

create policy "own_row_select" on "User" for select using (auth.uid()::text = id);
create policy "own_row_update" on "User" for update using (auth.uid()::text = id);

create policy "own_plants" on "Plant" for all using (auth.uid()::text = "userId");
create policy "own_scans" on "Scan" for all using (auth.uid()::text = "userId");
create policy "own_scan_flags" on "ScanFlag" for all using (auth.uid()::text = "userId");
create policy "own_discussions" on "Discussion" for all using (auth.uid()::text = "userId");
create policy "own_messages" on "Message" for all using (
  exists (select 1 from "Discussion" d where d.id = "Message"."discussionId" and d."userId" = auth.uid()::text)
);
create policy "own_notifications" on "Notification" for all using (auth.uid()::text = "userId");
create policy "own_notification_prefs" on "NotificationPreference" for all using (auth.uid()::text = "userId");
create policy "own_gamification_profile" on "GamificationProfile" for select using (auth.uid()::text = "userId");
create policy "own_xp_transactions" on "XpTransaction" for select using (auth.uid()::text = "userId");
create policy "own_badges" on "UserBadge" for select using (auth.uid()::text = "userId");
create policy "own_lesson_progress" on "LessonProgress" for all using (auth.uid()::text = "userId");
create policy "own_unit_progress" on "UserUnitProgress" for all using (auth.uid()::text = "userId");
create policy "own_level_progress" on "UserLevelProgress" for all using (auth.uid()::text = "userId");
create policy "own_refresh_tokens" on "RefreshToken" for all using (auth.uid()::text = "userId");
create policy "own_password_resets" on "PasswordResetToken" for all using (auth.uid()::text = "userId");
create policy "own_devices" on "Device" for all using (auth.uid()::text = "userId");

-- Community content: readable by any authenticated user (forum is not
-- private), writes still scoped to the author.
create policy "questions_read_all" on "Question" for select using (true);
create policy "questions_write_own" on "Question" for insert with check (auth.uid()::text = "authorId");
create policy "questions_update_own" on "Question" for update using (auth.uid()::text = "authorId");
create policy "replies_read_all" on "Reply" for select using (true);
create policy "replies_write_own" on "Reply" for insert with check (auth.uid()::text = "authorId");
create policy "votes_own" on "Vote" for all using (auth.uid()::text = "userId");
create policy "reports_own" on "Report" for all using (auth.uid()::text = "reporterId");

-- Curriculum content: public read (per Lampiran A -- levels/units/lessons are
-- fetched directly by mobile without going through the backend).
create policy "levels_read_all" on "Level" for select using (true);
create policy "units_read_all" on "Unit" for select using (true);
create policy "lessons_read_published" on "Lesson" for select using (status = 'PUBLISHED');

-- Idempotency, quiz/final-test attempts, exercise submissions: backend-only,
-- no direct-Supabase access is documented for these, so no `authenticated`
-- policy is added -- they stay default-deny for anon/authenticated roles and
-- are only reachable via the backend's service-role connection.
