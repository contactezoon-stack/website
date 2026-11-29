import { bookingStatusEnum, cvStatusEnum, medicalStatusEnum, userRoleEnum, visaStampingStatusEnum, wekalaStatusEnum } from "../../db/schema/enums";

const allowedFields = new Set([
  "role", "status", "isActive", "isArchived", "isBlocked", "showInSupport", "medicalStatus",
  "wekalaStatus", "visaStampingStatus", "targetRole", "records", "passwordChanged",
]);

export function selectAuditFields(input: unknown) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const allowedStatuses = new Set<string>([
    ...cvStatusEnum.enumValues, ...bookingStatusEnum.enumValues, ...medicalStatusEnum.enumValues,
    ...userRoleEnum.enumValues, ...visaStampingStatusEnum.enumValues, ...wekalaStatusEnum.enumValues,
  ]);
  return Object.fromEntries(Object.entries(input).filter(([key, value]) => allowedFields.has(key)
    && (typeof value === "boolean" || (key === "records" && typeof value === "number" && Number.isSafeInteger(value))
      || (typeof value === "string" && allowedStatuses.has(value)))));
}
