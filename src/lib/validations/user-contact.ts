import { normalizeDigits } from "@/lib/utils/digits";

export const USER_PHONE_MAX_LENGTH = 20;
export const USER_WHATSAPP_MAX_LENGTH = 50;
export const USER_JOB_TITLE_MAX_LENGTH = 100;
export const USER_NAME_EN_MAX_LENGTH = 100;

export interface UserContactInput {
  phone?: string | null;
  whatsapp?: string | null;
  jobTitle?: string | null;
  nameEn?: string | null;
}

export type UserContactValidationResult =
  | {
      ok: true;
      phone: string | null;
      whatsapp: string | null;
      jobTitle: string | null;
      nameEn: string | null;
    }
  | { ok: false; error: string };

/**
 * Normalizes Arabic/Persian numerals and enforces Neon's live column limits
 * (notably `users.phone` = varchar(20) in Neon PostgreSQL) before database writes.
 */
export function validateUserContactFields(input: UserContactInput): UserContactValidationResult {
  const cleanPhone = input.phone ? normalizeDigits(input.phone).trim() : "";
  if (cleanPhone.length > USER_PHONE_MAX_LENGTH) {
    return {
      ok: false,
      error: `رقم الاتصال يجب ألا يتجاوز ${USER_PHONE_MAX_LENGTH} خانة.`,
    };
  }

  const cleanWhatsapp = input.whatsapp ? normalizeDigits(input.whatsapp).trim() : "";
  if (cleanWhatsapp.length > USER_WHATSAPP_MAX_LENGTH) {
    return {
      ok: false,
      error: `رقم الواتساب يجب ألا يتجاوز ${USER_WHATSAPP_MAX_LENGTH} خانة.`,
    };
  }

  const cleanJobTitle = input.jobTitle ? input.jobTitle.trim() : "";
  if (cleanJobTitle.length > USER_JOB_TITLE_MAX_LENGTH) {
    return {
      ok: false,
      error: `المسمى الوظيفي يجب ألا يتجاوز ${USER_JOB_TITLE_MAX_LENGTH} حرفًا.`,
    };
  }

  const cleanNameEn = input.nameEn ? input.nameEn.trim() : "";
  if (cleanNameEn.length > USER_NAME_EN_MAX_LENGTH) {
    return {
      ok: false,
      error: `الاسم بالإنجليزية يجب ألا يتجاوز ${USER_NAME_EN_MAX_LENGTH} حرفًا.`,
    };
  }

  return {
    ok: true,
    phone: cleanPhone || null,
    whatsapp: cleanWhatsapp || null,
    jobTitle: cleanJobTitle || null,
    nameEn: cleanNameEn || null,
  };
}
