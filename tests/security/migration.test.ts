import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { hashPassword } from "../../src/lib/auth/password";
import { rateLimitQuery } from "../../src/lib/security/rate-limit-query";
import { restoreArchivedContractQuery } from "../../src/lib/security/archive-query";

test("the migration preserves business rows, resets only legacy credentials, and the shared limiter is atomic", async () => {
  const pg = await PGlite.create();
  try {
    await pg.exec(`
      CREATE TABLE users (id text PRIMARY KEY);
      CREATE TABLE accounts (user_id text, provider_id text, password text, updated_at timestamptz);
      CREATE TABLE sessions (user_id text);
      CREATE TABLE clients (id integer);
      CREATE TABLE worker_cvs (id integer);
      CREATE TABLE recruitment_contracts (id integer);
      INSERT INTO users VALUES ('legacy'), ('current');
      INSERT INTO sessions VALUES ('legacy'), ('current');
      INSERT INTO clients VALUES (1);
      INSERT INTO worker_cvs VALUES (1);
      INSERT INTO recruitment_contracts VALUES (1);
    `);
    const fixture = randomBytes(20).toString("hex");
    await pg.query("INSERT INTO accounts VALUES ('legacy', 'credential', $1, now()), ('current', 'credential', $2, now())",
      [fixture, hashPassword(fixture)]);
    const migration = await readFile("src/db/migrations/0001_security_phase.sql", "utf8");
    await pg.exec(migration);
    await pg.exec(migration);
    const flags = await pg.query<{ user_id: string; reset: boolean }>("SELECT user_id, password IS NULL AS reset FROM accounts ORDER BY user_id");
    assert.deepEqual(flags.rows, [{ user_id: "current", reset: false }, { user_id: "legacy", reset: true }]);
    assert.deepEqual((await pg.query("SELECT user_id FROM sessions")).rows, [{ user_id: "current" }]);
    for (const table of ["clients", "worker_cvs", "recruitment_contracts"]) {
      assert.equal((await pg.query("SELECT id FROM " + table)).rows.length, 1);
    }
    const database = drizzle(pg);
    const operations = await Promise.all(Array.from({ length: 8 }, () => database.execute<{ count: number }>(
      rateLimitQuery("shared-fixture", 3, 60_000),
    )));
    assert.equal(operations.filter((result) => result.rows[0].count <= 3).length, 3);
    await pg.exec("UPDATE security_rate_limits SET expires_at = now() - interval '1 second'");
    const afterReset = await database.execute<{ count: number }>(rateLimitQuery("shared-fixture", 3, 60_000));
    assert.equal(afterReset.rows[0].count, 1);
  } finally {
    await pg.close();
  }
});

test("restoring an archived contract updates its worker and writes both records in one statement", async () => {
  const pg = await PGlite.create();
  try {
    await pg.exec(`
      CREATE TABLE users (id text PRIMARY KEY);
      CREATE TABLE worker_cvs (id text PRIMARY KEY, status text, updated_at timestamptz);
      CREATE TABLE recruitment_contracts (id text PRIMARY KEY, worker_cv_id text,
        is_archived boolean, archived_at timestamptz, archive_reason text,
        arrival_confirmed_at timestamptz, updated_at timestamptz);
      CREATE TABLE system_audit_logs (user_id text REFERENCES users, action text, entity_type text, entity_id text);
      CREATE TABLE contract_status_history (contract_id text, status_category text,
        from_status text, to_status text, changed_by_user_id text);
      INSERT INTO users VALUES ('operator');
      INSERT INTO worker_cvs VALUES ('assigned', 'archived', now()), ('unrelated', 'draft', now());
      INSERT INTO recruitment_contracts VALUES ('contract', 'assigned', true, now(), 'arrived', now(), now());
    `);
    const db = drizzle(pg);
    await assert.rejects(db.execute(restoreArchivedContractQuery("contract", "unknown-actor")));
    assert.equal((await pg.query<{ is_archived: boolean }>("SELECT is_archived FROM recruitment_contracts")).rows[0].is_archived, true);
    assert.equal((await db.execute(restoreArchivedContractQuery("contract", "operator"))).rows.length, 1);
    assert.equal((await db.execute(restoreArchivedContractQuery("contract", "operator"))).rows.length, 0);
    assert.deepEqual((await pg.query("SELECT id, status FROM worker_cvs ORDER BY id")).rows,
      [{ id: "assigned", status: "contracted" }, { id: "unrelated", status: "draft" }]);
    assert.deepEqual((await pg.query("SELECT action FROM system_audit_logs")).rows, [{ action: "contract.restore" }]);
    assert.deepEqual((await pg.query("SELECT to_status FROM contract_status_history")).rows, [{ to_status: "restored" }]);
  } finally {
    await pg.close();
  }
});
