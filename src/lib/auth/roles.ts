// ==========================================
// ROLE DEFINITIONS & ROUTE PERMISSIONS MATRIX
// مصفوفة الصلاحيات والأدوار للداش بورد
// ==========================================

export type UserRole = "admin" | "employee" | "external_agency" | "client";

export type PermissionModuleKey =
  | "dashboard"      // /admin
  | "workers"        // /admin/workers
  | "workers_add"    // /admin/workers/new
  | "bookings"       // /admin/bookings
  | "operations"     // /admin/operations
  | "agencies"       // /admin/agencies
  | "agency_portal"  // /admin/agency
  | "airports"       // /admin/airports
  | "countries"      // /admin/countries
  | "users"          // /admin/users
  | "settings";      // /admin/settings

export interface ModulePermission {
  allowed: boolean;
  canView?: boolean;
  canCreate?: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
  canExport?: boolean;
}

export type UserCustomPermissions = Record<PermissionModuleKey, ModulePermission>;

export interface ModuleMetadata {
  key: PermissionModuleKey;
  nameAr: string;
  nameEn: string;
  route: string;
  category: "core" | "operations" | "partners" | "setup" | "system";
  categoryAr: string;
  description: string;
  iconName: string;
}

export const SYSTEM_MODULES_METADATA: ModuleMetadata[] = [
  {
    key: "dashboard",
    nameAr: "لوحة المؤشرات والقيادة",
    nameEn: "Dashboard & KPIs",
    route: "/admin",
    category: "core",
    categoryAr: "الرئيسية والطلبات",
    description: "الإحصائيات التشغيلية، الإيرادات، ومؤشرات مسار مساند العامة.",
    iconName: "LayoutDashboard",
  },
  {
    key: "bookings",
    nameAr: "طلبات وحجوزات العملاء",
    nameEn: "Client Bookings",
    route: "/admin/bookings",
    category: "core",
    categoryAr: "الرئيسية والطلبات",
    description: "استلام طلبات الموقع، المتابعة، والتحويل إلى عقود مساند.",
    iconName: "CalendarDays",
  },
  {
    key: "workers",
    nameAr: "دليل السير الذاتية والعمالة",
    nameEn: "Workers Directory",
    route: "/admin/workers",
    category: "operations",
    categoryAr: "السير الذاتية والاستقدام",
    description: "إدارة السير، تغيير الحالات، التعديل المباشر، والتحكم بالأسعار.",
    iconName: "Users",
  },
  {
    key: "workers_add",
    nameAr: "رفع سيرة ذاتية جديدة",
    nameEn: "Upload Worker CV",
    route: "/admin/workers/new",
    category: "operations",
    categoryAr: "السير الذاتية والاستقدام",
    description: "إدخال كادر جديد ورفع المستندات مع التدقيق الآلي والمانوال.",
    iconName: "UserPlus",
  },
  {
    key: "operations",
    nameAr: "مسار عمليات وعقود مساند الموحد",
    nameEn: "Musaned Operations Track",
    route: "/admin/operations",
    category: "operations",
    categoryAr: "العمليات والشركاء",
    description: "الفحص الطبي، الوكالات، ختم التأشيرة، تذاكر الوصول، وجدولة الاستقبال.",
    iconName: "GitMerge",
  },
  {
    key: "agencies",
    nameAr: "دليل وإدارة المكاتب الخارجية",
    nameEn: "Overseas Agencies",
    route: "/admin/agencies",
    category: "partners",
    categoryAr: "العمليات والشركاء",
    description: "إدارة وكالات الإرسال بالخارج، مسارات التدريب، والحسابات.",
    iconName: "Building2",
  },
  {
    key: "agency_portal",
    nameAr: "بوابة الوكالة الخارجية",
    nameEn: "Agency Portal",
    route: "/admin/agency",
    category: "partners",
    categoryAr: "العمليات والشركاء",
    description: "لوحة تحكم المكتب الخارجي لمتابعة كوادره وعقود مساند الخاصة به.",
    iconName: "Briefcase",
  },
  {
    key: "airports",
    nameAr: "المطارات ومحطات الوصول",
    nameEn: "Airports Management",
    route: "/admin/airports",
    category: "setup",
    categoryAr: "العمليات والشركاء",
    description: "إدارة محطات الوصول وتفعيل مطارات الاستقبال (الرياض، القصيم...).",
    iconName: "Plane",
  },
  {
    key: "countries",
    nameAr: "دول ومسارات الاستقدام",
    nameEn: "Countries & Routes",
    route: "/admin/countries",
    category: "setup",
    categoryAr: "العمليات والشركاء",
    description: "تفعيل الدول المعتمدة، وضبط العملات، وأرقام التأشيرات.",
    iconName: "Globe",
  },
  {
    key: "users",
    nameAr: "فريق العمل وإدارة الصلاحيات",
    nameEn: "Team & Permissions",
    route: "/admin/users",
    category: "system",
    categoryAr: "النظام والإعدادات",
    description: "إدارة حسابات الموظفين، كلمات المرور، ومصفوفة الصلاحيات.",
    iconName: "ShieldCheck",
  },
  {
    key: "settings",
    nameAr: "الإعدادات العامة للنظام",
    nameEn: "General Settings",
    route: "/admin/settings",
    category: "system",
    categoryAr: "النظام والإعدادات",
    description: "الهوية، بوابات الدفع، وإعدادات الربط التقني والرسائل.",
    iconName: "Settings",
  },
];

/**
 * توليد الصلاحيات الافتراضية لأي دور
 */
export function getDefaultPermissionsForRole(role: UserRole): UserCustomPermissions {
  switch (role) {
    case "admin":
      return {
        dashboard: { allowed: true, canView: true, canCreate: true, canEdit: true, canDelete: true, canExport: true },
        workers: { allowed: true, canView: true, canCreate: true, canEdit: true, canDelete: true, canExport: true },
        workers_add: { allowed: true, canView: true, canCreate: true, canEdit: true, canDelete: true, canExport: true },
        bookings: { allowed: true, canView: true, canCreate: true, canEdit: true, canDelete: true, canExport: true },
        operations: { allowed: true, canView: true, canCreate: true, canEdit: true, canDelete: true, canExport: true },
        agencies: { allowed: true, canView: true, canCreate: true, canEdit: true, canDelete: true, canExport: true },
        agency_portal: { allowed: true, canView: true, canCreate: true, canEdit: true, canDelete: true, canExport: true },
        airports: { allowed: true, canView: true, canCreate: true, canEdit: true, canDelete: true, canExport: true },
        countries: { allowed: true, canView: true, canCreate: true, canEdit: true, canDelete: true, canExport: true },
        users: { allowed: true, canView: true, canCreate: true, canEdit: true, canDelete: true, canExport: true },
        settings: { allowed: true, canView: true, canCreate: true, canEdit: true, canDelete: true, canExport: true },
      };

    case "employee":
      return {
        dashboard: { allowed: true, canView: true, canCreate: false, canEdit: false, canDelete: false, canExport: true },
        workers: { allowed: true, canView: true, canCreate: true, canEdit: true, canDelete: false, canExport: true },
        workers_add: { allowed: true, canView: true, canCreate: true, canEdit: true, canDelete: false, canExport: false },
        bookings: { allowed: true, canView: true, canCreate: true, canEdit: true, canDelete: false, canExport: true },
        operations: { allowed: true, canView: true, canCreate: true, canEdit: true, canDelete: false, canExport: true },
        agencies: { allowed: false, canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
        agency_portal: { allowed: false, canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
        airports: { allowed: false, canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
        countries: { allowed: false, canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
        users: { allowed: false, canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
        settings: { allowed: false, canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      };

    case "external_agency":
      return {
        dashboard: { allowed: false, canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
        workers: { allowed: true, canView: true, canCreate: false, canEdit: false, canDelete: false, canExport: false },
        workers_add: { allowed: true, canView: true, canCreate: true, canEdit: false, canDelete: false, canExport: false },
        bookings: { allowed: false, canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
        operations: { allowed: true, canView: true, canCreate: false, canEdit: false, canDelete: false, canExport: false },
        agencies: { allowed: false, canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
        agency_portal: { allowed: true, canView: true, canCreate: true, canEdit: true, canDelete: false, canExport: true },
        airports: { allowed: false, canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
        countries: { allowed: false, canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
        users: { allowed: false, canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
        settings: { allowed: false, canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      };

    case "client":
    default:
      return {
        dashboard: { allowed: false, canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
        workers: { allowed: false, canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
        workers_add: { allowed: false, canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
        bookings: { allowed: false, canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
        operations: { allowed: false, canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
        agencies: { allowed: false, canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
        agency_portal: { allowed: false, canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
        airports: { allowed: false, canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
        countries: { allowed: false, canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
        users: { allowed: false, canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
        settings: { allowed: false, canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      };
  }
}

export function getModuleKeyForRoute(pathname: string): PermissionModuleKey | null {
  if (pathname === "/admin" || pathname === "/admin/") return "dashboard";
  if (pathname.startsWith("/admin/workers/new")) return "workers_add";
  if (pathname.startsWith("/admin/workers")) return "workers";
  if (pathname.startsWith("/admin/bookings")) return "bookings";
  if (pathname.startsWith("/admin/operations")) return "operations";
  if (pathname.startsWith("/admin/agencies")) return "agencies";
  if (pathname.startsWith("/admin/agency")) return "agency_portal";
  if (pathname.startsWith("/admin/airports")) return "airports";
  if (pathname.startsWith("/admin/countries")) return "countries";
  if (pathname.startsWith("/admin/users")) return "users";
  if (pathname.startsWith("/admin/settings")) return "settings";
  return null;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  agencyId?: string | null;
  agencyName?: string | null;
  image?: string | null;
  permissions?: UserCustomPermissions | null;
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
      "/admin/workers",
      "/admin/operations",
    ],
    deniedPrefixes: [
      "/admin/bookings",
      "/admin/operations/archive",
      "/admin/users",
      "/admin/settings",
      "/admin/audit",
      "/admin/clients",
      "/admin/countries",
      "/admin/agencies",
      "/admin/airports",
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
 * فحص ما إذا كان المسار مسموحاً لمستخدم معين (مع دعم الصلاحيات الفردية المخصصة)
 */
export function isRouteAllowedForRole(
  pathname: string,
  role: UserRole,
  customPermissions?: UserCustomPermissions | null
): boolean {
  if (role === "admin") return true;

  // معالجة خاصة لمكاتب الاستقدام الخارجية
  if (role === "external_agency") {
    // المسارات المحظورة على المكاتب الخارجية
    if (
      pathname.startsWith("/admin/operations/archive") ||
      pathname.startsWith("/admin/bookings") ||
      pathname.startsWith("/admin/users") ||
      pathname.startsWith("/admin/settings") ||
      pathname.startsWith("/admin/countries") ||
      pathname.startsWith("/admin/agencies") ||
      pathname.startsWith("/admin/airports")
    ) {
      return false;
    }

    // المسارات المصرح بها للمكتب الخارجي
    if (
      pathname.startsWith("/admin/agency") ||
      pathname.startsWith("/admin/workers") ||
      pathname.startsWith("/admin/operations")
    ) {
      return true;
    }
  }

  // إذا كان للمستخدم صلاحيات فردية مخصصة، يتم فحصها أولاً
  const moduleKey = getModuleKeyForRoute(pathname);
  if (customPermissions && moduleKey && customPermissions[moduleKey]) {
    return Boolean(customPermissions[moduleKey].allowed);
  }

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

/**
 * فحص دقيق لصلاحية تنفيذ عملية (إضافة، تعديل، حذف، عرض، تصدير) على موديول محدد
 */
export function hasModuleCapability(
  user: SessionUser | null | undefined,
  moduleKey: PermissionModuleKey,
  capability: "allowed" | "canView" | "canCreate" | "canEdit" | "canDelete" | "canExport" = "allowed"
): boolean {
  if (!user || user.role === "client") return false;
  if (user.role === "admin") return true;
  if (user.role === "external_agency") {
    if (!user.agencyId) return false;
    const ceiling = getDefaultPermissionsForRole("external_agency")[moduleKey];
    if (!ceiling.allowed || (capability !== "allowed" && ceiling[capability] !== true)) return false;
  }

  // مصفوفة افتراضية للدور
  const roleDefaults = getDefaultPermissionsForRole(user.role);
  const defaultPerm = roleDefaults?.[moduleKey];
  const customPerm = user.permissions?.[moduleKey];
  const perm = customPerm || defaultPerm;

  if (!perm || !perm.allowed) return false;
  if (capability === "allowed") return true;
  return perm[capability] === true;
}

export function isInternalOperator(user: SessionUser | null | undefined): user is SessionUser & { role: "admin" | "employee" } {
  return user?.role === "admin" || user?.role === "employee";
}

export function canManageInternalModule(
  user: SessionUser | null | undefined,
  module: PermissionModuleKey,
  capability: NonNullable<Parameters<typeof hasModuleCapability>[2]>,
): user is SessionUser & { role: "admin" | "employee" } {
  return isInternalOperator(user) && hasModuleCapability(user, module, capability);
}

export function canReadWorkerPrivateData(user: SessionUser | null, agencyId: string | null) {
  if (isInternalOperator(user)) {
    return hasModuleCapability(user, "workers", "canView") || hasModuleCapability(user, "operations", "canView");
  }
  return user?.role === "external_agency"
    && Boolean(user.agencyId)
    && user.agencyId === agencyId
    && (hasModuleCapability(user, "workers", "canView") || hasModuleCapability(user, "agency_portal", "canView"));
}
