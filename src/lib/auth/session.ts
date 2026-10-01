import { cookies } from "next/headers";
import { SessionUser, UserRole } from "./roles";

export const AUTH_COOKIE_NAME = "kafaa_admin_session";

export const DEMO_STAFF_USERS: SessionUser[] = [
  {
    id: "usr_admin_01",
    name: "م. فهد التميمي",
    email: "admin@kafaa-recruitment.com",
    role: "admin",
    image: null,
  },
  {
    id: "usr_emp_02",
    name: "سارة العلي (خدمة عملاء)",
    email: "sara@kafaa-recruitment.com",
    role: "employee",
    image: null,
  },
  {
    id: "usr_emp_03",
    name: "خالد المنصور (مبيعات واستقدام)",
    email: "khalid@kafaa-recruitment.com",
    role: "employee",
    image: null,
  },
  {
    id: "usr_agency_03",
    name: "Global Manpower Agency (Manila)",
    email: "manila.partner@globalmanpower.ph",
    role: "external_agency",
    agencyId: "9e8b667e-adff-4821-962c-6854243ad599",
    agencyName: "مكتب مانيلا الدولي للتوظيف",
    image: null,
  },
];

// مستخدم تجريبي افتراضي لكل دور لتسهيل التطوير والتنقل السريع
export const DEMO_USERS: Record<UserRole, SessionUser> = {
  admin: DEMO_STAFF_USERS[0],
  employee: DEMO_STAFF_USERS[1],
  external_agency: DEMO_STAFF_USERS[3],
  client: {
    id: "usr_client_04",
    name: "عبدالله الشمري",
    email: "client@example.com",
    role: "client",
    image: null,
  },
};


/**
 * قراءة جلسة المستخدم الحالي (Server Component / Server Action فقط)
 */
export async function getCurrentSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  if (!sessionCookie) {
    return null;
  }

  try {
    const parsed = JSON.parse(decodeURIComponent(sessionCookie)) as SessionUser;
    if (parsed && parsed.id && parsed.role) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * تسجيل الدخول وإنشاء كوكي الجلسة
 */
export async function createSessionCookie(user: SessionUser) {
  const cookieStore = await cookies();
  const serialized = encodeURIComponent(JSON.stringify(user));

  cookieStore.set(AUTH_COOKIE_NAME, serialized, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // أسبوع كامل
  });
}

/**
 * تسجيل الخروج وحذف كوكي الجلسة
 */
export async function destroySessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIE_NAME);
}
