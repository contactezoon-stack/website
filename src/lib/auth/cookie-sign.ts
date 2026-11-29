import type { UserRole } from "./roles";

export interface SignedSessionPayload {
  sid: string;
  token: string;
  id: string;
  role: UserRole;
  exp: number;
}

function getSigningSecret(): string {
  const configured = process.env.SESSION_SECRET?.trim() ?? "";
  return configured.length >= 32 ? configured : "";
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function fromBase64Url(str: string): Uint8Array | null {
  try {
    const padded = str.replace(/-/g, "+").replace(/_/g, "/");
    const padLen = (4 - (padded.length % 4)) % 4;
    const base64 = padded + "=".repeat(padLen);
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

/**
 * Signs a compact session payload using HMAC-SHA256 (Web Crypto compatible for Proxy & Server Actions).
 */
export async function signSessionPayload(
  payload: SignedSessionPayload
): Promise<string> {
  const secret = getSigningSecret();
  if (!secret) {
    throw new Error(
      "اضبط SESSION_SECRET في متغيرات البيئة."
    );
  }

  const encoder = new TextEncoder();
  const encodedPayload = toBase64Url(encoder.encode(JSON.stringify(payload)));
  const key = await importHmacKey(secret);
  const sigBuffer = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(encodedPayload)
  );
  const signature = toBase64Url(new Uint8Array(sigBuffer));
  return `${encodedPayload}.${signature}`;
}

/**
 * Verifies an HMAC-SHA256 signed session cookie token and checks expiration.
 */
export async function verifySessionToken(
  cookieValue: string | undefined | null
): Promise<SignedSessionPayload | null> {
  if (!cookieValue || typeof cookieValue !== "string") {
    return null;
  }

  const dotIdx = cookieValue.indexOf(".");
  if (dotIdx <= 0 || dotIdx === cookieValue.length - 1) {
    return null;
  }

  const encodedPayload = cookieValue.slice(0, dotIdx);
  const signatureStr = cookieValue.slice(dotIdx + 1);
  if (cookieValue.indexOf(".", dotIdx + 1) !== -1) {
    return null;
  }

  const secret = getSigningSecret();
  if (!secret) {
    return null;
  }

  const sigBytes = fromBase64Url(signatureStr);
  if (!sigBytes) {
    return null;
  }

  try {
    const encoder = new TextEncoder();
    const key = await importHmacKey(secret);
    const sigCopy = new Uint8Array(sigBytes.length);
    sigCopy.set(sigBytes);
    const isValid = await crypto.subtle.verify(
      "HMAC",
      key,
      sigCopy,
      encoder.encode(encodedPayload)
    );
    if (!isValid) {
      return null;
    }

    const payloadBytes = fromBase64Url(encodedPayload);
    if (!payloadBytes) {
      return null;
    }

    const decoded = JSON.parse(
      new TextDecoder().decode(payloadBytes)
    ) as SignedSessionPayload;

    if (
      !decoded ||
      typeof decoded.sid !== "string" ||
      typeof decoded.token !== "string" ||
      typeof decoded.id !== "string" ||
      typeof decoded.role !== "string" ||
      typeof decoded.exp !== "number"
    ) {
      return null;
    }

    if (Date.now() > decoded.exp) {
      return null;
    }

    return decoded;
  } catch {
    return null;
  }
}
