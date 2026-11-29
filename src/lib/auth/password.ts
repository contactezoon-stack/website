import { randomBytes, scryptSync, timingSafeEqual } from "crypto";

const HASH_PREFIX = "scrypt:";
const HASH_FORMAT = /^scrypt:[0-9a-f]{32}:[0-9a-f]{128}$/;

export function isStrongPassword(value: unknown): value is string {
  return typeof value === "string" && value.trim().length >= 12 && value.length <= 128;
}

export function hashPassword(plain: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(plain, salt, 64).toString("hex");
  return `${HASH_PREFIX}${salt}:${derived}`;
}

export function verifyPassword(plain: string, stored: string | null | undefined): boolean {
  if (!stored || !HASH_FORMAT.test(stored) || plain.length > 128) return false;
  const parts = stored.slice(HASH_PREFIX.length).split(":");
  const [salt, keyHex] = parts;
  const keyBuf = Buffer.from(keyHex, "hex");
  const derivedBuf = scryptSync(plain, salt, 64);

  if (keyBuf.length !== derivedBuf.length) return false;
  return timingSafeEqual(keyBuf, derivedBuf);
}
