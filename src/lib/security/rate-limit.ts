import { createHash } from "node:crypto";
import { isIP } from "node:net";
import { headers } from "next/headers";
import { lt, sql } from "drizzle-orm";
import { db } from "@/db";
import { securityRateLimits } from "@/db/schema";
import { rateLimitQuery } from "./rate-limit-query";

type Limit = { namespace: string; limit: number; windowMs: number; identifier?: string; perIdentity?: boolean };

export async function getClientIp() {
  const field = process.env.RATE_LIMIT_TRUSTED_IP_HEADER ?? (process.env.VERCEL ? "x-vercel-forwarded-for" : "");
  if (!field || !/^[a-z0-9-]+$/i.test(field)) return "unknown";
  const value = (await headers()).get(field)?.trim();
  return value && isIP(value) ? value : "unknown";
}

export async function enforceRateLimit(params: Limit): Promise<{ allowed: boolean; retryAfterSec: number }> {
  const ip = params.perIdentity ? "" : await getClientIp();
  const key = createHash("sha256").update(JSON.stringify([params.namespace, ip, params.identifier ?? ""])).digest("hex");
  try {
    const { rows: [counter] } = await db.execute<{ count: number; expires_at: string }>(
      rateLimitQuery(key, params.limit, params.windowMs),
    );

    if (counter && Math.random() < 0.01) {
      await db.delete(securityRateLimits).where(lt(securityRateLimits.expiresAt, sql`now() - interval '1 hour'`)).catch(() => {});
    }
    return counter && counter.count <= params.limit
      ? { allowed: true, retryAfterSec: 0 }
      : { allowed: false, retryAfterSec: counter
        ? Math.max(1, Math.ceil((new Date(counter.expires_at).getTime() - Date.now()) / 1000)) : 60 };
  } catch {
    return { allowed: false, retryAfterSec: 60 };
  }
}
