/**
 * Convert Arabic-Indic (٠-٩) and Persian (۰-۹) digits to Western ASCII digits (0-9).
 */
export function normalizeDigits(val: unknown): string {
  if (typeof val !== "string") return "";
  return val
    .replace(/[\u0660-\u0669]/g, (c) => String(c.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (c) => String(c.charCodeAt(0) - 0x06f0))
    .trim();
}

export function extractDigits(val: unknown): string {
  return normalizeDigits(val).replace(/\D/g, "");
}
