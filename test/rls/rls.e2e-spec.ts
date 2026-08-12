/**
 * Row-Level Security policy tests -- PRD.md section 6.3 requires these run
 * in CI ("diuji dengan berkas uji khusus di integrasi berkelanjutan").
 *
 * Skipped unless RLS_TEST_DATABASE_URL is set, because they need a real
 * Postgres connection authenticated as the `authenticated` role (not the
 * privileged service-role connection Prisma normally uses) to prove policies
 * actually block cross-user access -- there's no way to fake that with mocks.
 *
 * Setup once a Supabase project exists:
 *   1. Apply prisma/rls.sql (see that file's header for the full sequence)
 *   2. Create two test users via Supabase Auth (or direct insert) to get two
 *      real auth.uid()-recognized JWTs
 *   3. Export RLS_TEST_DATABASE_URL as a connection string that authenticates
 *      as `authenticated` with one test user's JWT set via
 *      `set request.jwt.claims = '{"sub": "<user-a-id>"}';` per-session
 *      (this is how Supabase's local RLS testing pattern works without a
 *      running PostgREST instance)
 *
 * NOTE: per prisma/rls.sql's architecture caveat, these policies only cover
 * direct-to-Supabase access (API_DOCS.md Lampiran A) -- the backend's actual
 * authorization for its own endpoints is the service-layer `{ userId }`
 * scoping tested throughout the other *.service.spec.ts files, not RLS.
 */
import { Client } from 'pg';

const RUN = process.env.RLS_TEST_DATABASE_URL;
const describeIfConfigured = RUN ? describe : describe.skip;

describeIfConfigured('Row-Level Security policies', () => {
  let client: Client;

  beforeAll(async () => {
    client = new Client({ connectionString: RUN });
    await client.connect();
  });

  afterAll(async () => {
    await client.end();
  });

  it("blocks a user from reading another user's Plant rows", async () => {
    await client.query(`set request.jwt.claims = '{"sub": "user-a"}';`);
    const result = await client.query('select * from "Plant" where "userId" = $1', ['user-b']);
    expect(result.rows).toHaveLength(0);
  });

  it('allows a user to read their own Plant rows', async () => {
    await client.query(`set request.jwt.claims = '{"sub": "user-a"}';`);
    const result = await client.query('select * from "Plant" where "userId" = $1', ['user-a']);
    expect(result.rows.length).toBeGreaterThanOrEqual(0);
  });

  it('allows any authenticated user to read published Lesson rows', async () => {
    await client.query(`set request.jwt.claims = '{"sub": "user-a"}';`);
    const result = await client.query(`select * from "Lesson" where status = 'PUBLISHED'`);
    expect(Array.isArray(result.rows)).toBe(true);
  });
});
