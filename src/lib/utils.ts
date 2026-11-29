import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { extractDigits } from "@/lib/utils/digits";
import { normalizeWhatsAppDigits } from "@/lib/utils/whatsapp";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function cleanDigits(val: string): string {
  return extractDigits(val);
}

export function formatWhatsAppNumber(val?: string | null): string {
  return normalizeWhatsAppDigits(val);
}

export function formatDisplayPhone(val?: string | null): string {
  if (!val) return "";
  const digits = cleanDigits(val);
  if (digits.startsWith("05") && digits.length === 10) {
    return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
  }
  if (digits.startsWith("9665") && digits.length === 12) {
    const local = "0" + digits.slice(3);
    return `${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`;
  }
  return val;
}
