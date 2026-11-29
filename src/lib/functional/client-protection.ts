import { extractDigits, normalizeDigits } from "@/lib/utils/digits";

export interface ExistingClientMatch {
  id: string;
  nationalId: string | null;
  primaryPhone: string;
}

export type ClientOwnershipResolution =
  | { allowed: true; existingClientId: string | null }
  | { allowed: false; error: string };

/**
 * Resolve existing client ownership without allowing unauthenticated visitors to
 * overwrite, hijack, or cross-link existing client profiles via phone/national ID collisions.
 */
export function resolvePublicClientOwnership(params: {
  providedNationalId?: string | null;
  clientByPhone?: ExistingClientMatch | null;
  clientById?: ExistingClientMatch | null;
}): ClientOwnershipResolution {
  const cleanId = params.providedNationalId ? normalizeDigits(params.providedNationalId) : null;
  const byPhone = params.clientByPhone ?? null;
  const byId = params.clientById ?? null;

  if (cleanId && byId) {
    if (!byPhone || byId.id !== byPhone.id) {
      return {
        allowed: false,
        error: "رقم الهوية أو الجوال مسجل مسبقاً بسجل عميل آخر، يرجى استخدام نفس رقم الجوال المسجل أو التواصل مع خدمة العملاء.",
      };
    }
  }

  if (byPhone) {
    const storedRealId =
      byPhone.nationalId && /^[12]\d{9}$/.test(byPhone.nationalId) && !byPhone.nationalId.startsWith("9")
        ? byPhone.nationalId
        : null;

    if (cleanId && storedRealId && cleanId !== storedRealId) {
      return {
        allowed: false,
        error: "رقم الهوية المدخل لا يطابق السجل المسجل لهذا الجوال.",
      };
    }

    // Read-only link to the existing client record; public forms never mutate stored client fields.
    return { allowed: true, existingClientId: byPhone.id };
  }

  return { allowed: true, existingClientId: null };
}

export function cleanOptionalPhone(raw: unknown): string {
  const normalized = normalizeDigits(typeof raw === "string" ? raw : "").replace(/\s+/g, "");
  return normalized;
}

export function cleanOptionalDigits(raw: unknown): string {
  return extractDigits(typeof raw === "string" ? raw : "");
}
