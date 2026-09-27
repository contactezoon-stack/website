// ==========================================
// ROLE DEFINITIONS & ROUTE PERMISSIONS MATRIX
// مصفوفة الصلاحيات والأدوار للداش بورد
// ==========================================

export type UserRole = "admin" | "employee" | "external_agency" | "client";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  agencyId?: string | null;
  agencyName?: string | null;
  image?: string | null;
}

/**
 * مصفوفة المسارات المسموحة لكل دور داخل لوحة التحكم
 */
export const ROLE_ROUTE_PERMISSIONS: Record<UserRole, {
  allowedPrefixes: string[];
  deniedPrefixes: string[];
  defaultRedirect: string;
}> = {
  admin: {
    allowedPrefixes: ["/admin"],
    deniedPrefixes: [],
    defaultRedirect: "/admin",
  },
  employee: {
    allowedPrefixes: [
      "/admin",
      "/admin/workers",
      "/admin/bookings",
      "/admin/operations",
    ],
    deniedPrefixes: [
      "/admin/users",
      "/admin/settings",
      "/admin/financials",
      "/admin/audit",
    ],
    defaultRedirect: "/admin",
  },
  external_agency: {
    allowedPrefixes: [
      "/admin/agency",
      "/admin/workers/new",
    ],
    deniedPrefixes: [
      "/admin/bookings",
      "/admin/operations",
      "/admin/users",
      "/admin/settings",
      "/admin/audit",
      "/admin/clients",
    ],
    defaultRedirect: "/admin/agency",
  },
  client: {
    allowedPrefixes: [],
    deniedPrefixes: ["/admin"],
    defaultRedirect: "/track",
  },
};

/**
 * فحص ما إذا كان المسار مسموحاً لدور معين
 */
export function isRouteAllowedForRole(pathname: string, role: UserRole): boolean {
  if (role === "admin") return true;

  const permissions = ROLE_ROUTE_PERMISSIONS[role];
  if (!permissions) return false;

  // التحقق من المسارات المحظورة أولاً
  const isDenied = permissions.deniedPrefixes.some((prefix) =>
    pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  if (isDenied) return false;

  // التحقق من المسارات المسموحة
  const isAllowed = permissions.allowedPrefixes.some((prefix) =>
    pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  return isAllowed;
}
