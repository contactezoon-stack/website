import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function cleanDigits(val: string): string {
  return val.replace(/\D/g, "");
}

export function formatWhatsAppNumber(val?: string | null): string {
  if (!val) return "";
  let digits = cleanDigits(val);
  if (digits.startsWith("05") && digits.length === 10) {
    return "966" + digits.slice(1);
  }
  if (digits.startsWith("5") && digits.length === 9) {
    return "966" + digits;
  }
  return digits;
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
