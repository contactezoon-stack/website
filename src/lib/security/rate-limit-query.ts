import { sql } from "drizzle-orm";

export function rateLimitQuery(key: string, limit: number, windowMs: number) {
  return sql`
    INSERT INTO security_rate_limits (key, count, expires_at)
    VALUES (${key}, 1, now() + (${windowMs}::bigint * interval '1 millisecond'))
    ON CONFLICT (key) DO UPDATE SET
      count = CASE WHEN security_rate_limits.expires_at <= now()
        THEN 1 ELSE LEAST(security_rate_limits.count + 1, ${limit + 1}) END,
      expires_at = CASE WHEN security_rate_limits.expires_at <= now()
        THEN now() + (${windowMs}::bigint * interval '1 millisecond') ELSE security_rate_limits.expires_at END
    RETURNING count, expires_at
  `;
}
