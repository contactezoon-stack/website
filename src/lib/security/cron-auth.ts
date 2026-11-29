import { timingSafeEqual } from "node:crypto";

export const MIN_CRON_SECRET_LENGTH = 16;

/**
 * Constant-time validation for Bearer CRON_SECRET headers.
 * Safely compares UTF-8 byte buffers so mismatched multi-byte inputs never throw RangeError.
 */
export function validateCronAuthorization(
  authHeader: string | null | undefined,
  configuredSecret: string | null | undefined = process.env.CRON_SECRET,
): boolean {
  const configured = configuredSecret?.trim();
  if (!configured || configured.length < MIN_CRON_SECRET_LENGTH) {
    return false;
  }

  const header = (authHeader || "").trim();
  const match = /^Bearer\s+(.+)$/i.exec(header);
  if (!match) {
    return false;
  }

  const token = match[1].trim();
  if (!token) {
    return false;
  }

  const tokenBuf = Buffer.from(token, "utf8");
  const secretBuf = Buffer.from(configured, "utf8");
  if (tokenBuf.byteLength !== secretBuf.byteLength) {
    return false;
  }

  return timingSafeEqual(tokenBuf, secretBuf);
}
