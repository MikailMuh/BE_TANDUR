-- Stops XP from being farmed by repeating the same lesson, exercise, quiz, or final test.
--
-- The service-level guards handle the ordinary case, but they read-then-write: two
-- requests arriving in the same millisecond both see "not yet awarded" and both pay
-- out. Only the database can settle that, so it is settled here.
--
-- The two data statements below are NOT optional cleanup. The unique index cannot be
-- created while duplicate rows exist, so any database that has been used before this
-- migration would fail to deploy without them.

-- 1. Keep the earliest transaction per (user, reason, reference); drop the rest.
--    Rows with a NULL reference are left alone: FIRST_DAILY_SCAN is awarded with no
--    reference at all and is genuinely repeatable, once per day, forever.
DELETE FROM "XpTransaction" a
USING "XpTransaction" b
WHERE a."userId" = b."userId"
  AND a."reason" = b."reason"
  AND a."referenceType" = b."referenceType"
  AND a."referenceId" = b."referenceId"
  AND a."referenceType" IS NOT NULL
  AND a."referenceId" IS NOT NULL
  AND (a."createdAt" > b."createdAt"
       OR (a."createdAt" = b."createdAt" AND a."id" > b."id"));

-- 2. Rebuild each profile from the transactions that survived. Without this the
--    ledger and the profile would disagree, and the profile is what users see.
--    Level mirrors GamificationService.levelFromXp: floor(totalXp / 250) + 1.
UPDATE "GamificationProfile" p
SET "totalXp" = COALESCE(s.total, 0),
    "level" = FLOOR(COALESCE(s.total, 0) / 250.0)::int + 1
FROM (
  SELECT u."id" AS "userId",
         (SELECT COALESCE(SUM(t."amount"), 0)
          FROM "XpTransaction" t WHERE t."userId" = u."id") AS total
  FROM "User" u
) s
WHERE p."userId" = s."userId";

-- 3. The guarantee itself.
CREATE UNIQUE INDEX "XpTransaction_userId_reason_referenceType_referenceId_key"
  ON "XpTransaction"("userId", "reason", "referenceType", "referenceId");
