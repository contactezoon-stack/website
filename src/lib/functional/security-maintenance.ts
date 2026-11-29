import { sql } from "drizzle-orm";

/**
 * Atomically deletes expired verification tokens (including password resets),
 * expired user sessions, and expired rate-limit counters without affecting active records.
 */
export function cleanupExpiredSecurityRecordsQuery(referenceTime: Date = new Date()) {
  const cutoffIso = referenceTime.toISOString();
  return sql`
    WITH deleted_verifications AS (
      DELETE FROM verifications
      WHERE expires_at <= CAST(${cutoffIso} AS timestamptz)
      RETURNING id
    ),
    deleted_sessions AS (
      DELETE FROM sessions
      WHERE expires_at <= CAST(${cutoffIso} AS timestamptz)
      RETURNING id
    ),
    deleted_rate_limits AS (
      DELETE FROM security_rate_limits
      WHERE expires_at <= CAST(${cutoffIso} AS timestamptz)
      RETURNING key
    )
    SELECT
      (SELECT COUNT(*)::int FROM deleted_verifications) AS cleaned_verifications,
      (SELECT COUNT(*)::int FROM deleted_sessions) AS cleaned_sessions,
      (SELECT COUNT(*)::int FROM deleted_rate_limits) AS cleaned_rate_limits
  `;
}
