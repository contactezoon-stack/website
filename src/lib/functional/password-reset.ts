import { createHash, randomBytes, randomUUID } from "node:crypto";
import { sql, type SQLWrapper } from "drizzle-orm";
import { hashPassword, isStrongPassword } from "@/lib/auth/password";

export const PASSWORD_RESET_TTL_MINUTES = 30;
export const PASSWORD_RESET_PREFIX = "password_reset:";

type SqlExecutor = {
  execute: (query: SQLWrapper) => Promise<{ rows: Record<string, unknown>[] }>;
};

export function hashPasswordResetToken(rawToken: string): string {
  return createHash("sha256").update(rawToken.trim()).digest("hex");
}

export async function issuePasswordResetToken(
  executor: SqlExecutor,
  userId: string,
  now: Date = new Date(),
): Promise<{ rawToken: string; tokenHash: string; expiresAt: Date }> {
  const rawToken = randomBytes(32).toString("base64url");
  const tokenHash = hashPasswordResetToken(rawToken);
  const identifier = `${PASSWORD_RESET_PREFIX}${userId}`;
  const verificationId = randomUUID();
  const expiresAt = new Date(now.getTime() + PASSWORD_RESET_TTL_MINUTES * 60 * 1000);
  const nowIso = now.toISOString();
  const expIso = expiresAt.toISOString();

  await executor.execute(sql`
    WITH cleaned AS (
      DELETE FROM verifications
      WHERE identifier = CAST(${identifier} AS text)
    )
    INSERT INTO verifications (id, identifier, value, expires_at, created_at, updated_at)
    VALUES (
      CAST(${verificationId} AS text),
      CAST(${identifier} AS text),
      CAST(${tokenHash} AS text),
      CAST(${expIso} AS timestamptz),
      CAST(${nowIso} AS timestamptz),
      CAST(${nowIso} AS timestamptz)
    )
  `);

  return { rawToken, tokenHash, expiresAt };
}

export async function consumePasswordResetToken(
  executor: SqlExecutor,
  rawToken: string,
  newPassword: string,
  now: Date = new Date(),
): Promise<{ success: true; userId: string } | { success: false; error: string }> {
  const cleanToken = rawToken.trim();
  if (cleanToken.length < 20) {
    return { success: false, error: "رابط أو رمز استعادة كلمة المرور غير صالح" };
  }

  if (!isStrongPassword(newPassword)) {
    return {
      success: false,
      error: "كلمة المرور يجب أن تتكون من 12 خانة على الأقل وتحتوي على أحرف وأرقام",
    };
  }

  const tokenHash = hashPasswordResetToken(cleanToken);
  const hashedPassword = hashPassword(newPassword);
  const nowIso = now.toISOString();
  const newAccountId = randomUUID();

  const res = await executor.execute(sql`
    WITH consumed AS (
      DELETE FROM verifications
      WHERE identifier LIKE ${PASSWORD_RESET_PREFIX + "%"}
        AND value = CAST(${tokenHash} AS text)
        AND expires_at > CAST(${nowIso} AS timestamptz)
      RETURNING replace(identifier, ${PASSWORD_RESET_PREFIX}, '') AS user_id
    ),
    active_user AS (
      SELECT u.id
      FROM users u
      JOIN consumed c ON c.user_id = u.id
      WHERE u.is_active = true
      LIMIT 1
    ),
    updated_account AS (
      UPDATE accounts a
      SET password = CAST(${hashedPassword} AS text), updated_at = CAST(${nowIso} AS timestamptz)
      FROM active_user au
      WHERE a.user_id = au.id AND a.provider_id = 'credential'
      RETURNING a.user_id
    ),
    inserted_account AS (
      INSERT INTO accounts (id, user_id, account_id, provider_id, password, created_at, updated_at)
      SELECT
        CAST(${newAccountId} AS text),
        au.id,
        au.id,
        'credential',
        CAST(${hashedPassword} AS text),
        CAST(${nowIso} AS timestamptz),
        CAST(${nowIso} AS timestamptz)
      FROM active_user au
      WHERE NOT EXISTS (SELECT 1 FROM updated_account)
      RETURNING user_id
    ),
    revoked_sessions AS (
      DELETE FROM sessions s
      USING active_user au
      WHERE s.user_id = au.id
      RETURNING s.id
    ),
    audit AS (
      INSERT INTO system_audit_logs (user_id, action, entity_type, entity_id)
      SELECT au.id, 'PASSWORD_RESET_COMPLETED', 'user', au.id
      FROM active_user au
      RETURNING id
    )
    SELECT au.id AS user_id
    FROM active_user au
    WHERE EXISTS (SELECT 1 FROM updated_account UNION ALL SELECT 1 FROM inserted_account)
      AND EXISTS (SELECT 1 FROM audit)
  `);

  if (!res.rows.length) {
    return {
      success: false,
      error: "رابط استعادة كلمة المرور منتهي الصلاحية أو غير صالح أو تم استخدامه مسبقاً",
    };
  }

  return { success: true, userId: String(res.rows[0].user_id) };
}
