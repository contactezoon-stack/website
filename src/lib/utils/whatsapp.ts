import { extractDigits } from "./digits";

const KNOWN_CALLING_PREFIXES = [
  "966",
  "971",
  "965",
  "974",
  "973",
  "968",
  "962",
  "970",
  "972",
  "20",
  "249",
  "251",
  "254",
  "256",
  "63",
  "62",
  "94",
  "91",
  "92",
  "880",
];

/**
 * Normalize Saudi local numbers (e.g. 05XXXXXXXX / 5XXXXXXXX) and international numbers
 * with Arabic/Persian numerals into digits-only international WhatsApp format (no leading + or 00).
 */
export function normalizeWhatsAppDigits(rawPhone: string | null | undefined, defaultCountryCode = "966"): string {
  let digits = extractDigits(rawPhone || "");
  if (!digits) return "";

  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  }

  if (digits.startsWith("0") && digits.length >= 9 && digits.length <= 10) {
    return `${defaultCountryCode}${digits.slice(1)}`;
  }

  if (digits.startsWith("5") && digits.length === 9) {
    return `${defaultCountryCode}${digits}`;
  }

  if (KNOWN_CALLING_PREFIXES.some((prefix) => digits.startsWith(prefix))) {
    return digits;
  }

  return digits.length === 9 ? `${defaultCountryCode}${digits}` : digits;
}

export function buildWhatsAppUrl(rawPhone: string | null | undefined, message?: string): string {
  const digits = normalizeWhatsAppDigits(rawPhone);
  if (!digits) return "#";
  if (message && message.trim().length > 0) {
    return `https://api.whatsapp.com/send?phone=${digits}&text=${encodeURIComponent(message)}`;
  }
  return `https://wa.me/${digits}`;
}
