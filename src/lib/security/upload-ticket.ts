import { createHmac, timingSafeEqual } from "node:crypto";
import type { MediaCategory } from "./media-policy";

export interface UploadTicketPayload {
  userId: string;
  category: MediaCategory;
  bucket: string;
  objectKey: string;
  contentType: string;
  expectedSize: number;
  isPrivate: boolean;
  exp: number;
}

function getSigningSecret(): string {
  const secret = process.env.SESSION_SECRET?.trim();
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET is missing or too short to sign upload tickets.");
  }
  return secret;
}

export function signUploadTicket(payload: UploadTicketPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = createHmac("sha256", getSigningSecret()).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyUploadTicket(token?: string | null): UploadTicketPayload | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  try {
    const expectedSig = createHmac("sha256", getSigningSecret()).update(encoded).digest("base64url");
    const sigBuf = Buffer.from(sig, "utf8");
    const expectedBuf = Buffer.from(expectedSig, "utf8");
    if (sigBuf.byteLength !== expectedBuf.byteLength || !timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }

    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as Partial<UploadTicketPayload>;
    if (
      typeof parsed.userId !== "string" ||
      !parsed.userId ||
      typeof parsed.category !== "string" ||
      typeof parsed.bucket !== "string" ||
      !parsed.bucket ||
      typeof parsed.objectKey !== "string" ||
      !parsed.objectKey ||
      typeof parsed.contentType !== "string" ||
      !parsed.contentType ||
      typeof parsed.expectedSize !== "number" ||
      !Number.isInteger(parsed.expectedSize) ||
      parsed.expectedSize <= 0 ||
      typeof parsed.isPrivate !== "boolean" ||
      typeof parsed.exp !== "number" ||
      parsed.exp < Date.now()
    ) {
      return null;
    }

    return parsed as UploadTicketPayload;
  } catch {
    return null;
  }
}
