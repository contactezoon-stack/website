"use server";

import { redirect } from "next/navigation";
import { createSessionCookie, destroySessionCookie, DEMO_USERS, DEMO_STAFF_USERS } from "./session";
import { UserRole, ROLE_ROUTE_PERMISSIONS } from "./roles";

/**
 * تسجيل الدخول التجريبي السريع بنقرة زر (للمعاينة واختبار الأدوار)
 */
export async function quickDemoLoginAction(role: UserRole): Promise<{ success: boolean; targetPath?: string; error?: string }> {
  try {
    const user = DEMO_USERS[role];
    if (!user) {
      return { success: false, error: "Invalid role selected" };
    }

    await createSessionCookie(user);

    const targetPath = ROLE_ROUTE_PERMISSIONS[role].defaultRedirect;
    return { success: true, targetPath };
  } catch (error: any) {
    console.error("quickDemoLoginAction error:", error);
    return { success: false, error: error?.message || "فشل تسجيل الدخول" };
  }
}

/**
 * تبديل الموظف أو المستخدم التجريبي بالمعرف (فوري وسلس بدون تعليق)
 */
export async function switchDemoUserAction(userId: string): Promise<{ success: boolean; targetPath?: string; error?: string }> {
  try {
    const user = DEMO_STAFF_USERS.find((u) => u.id === userId);
    if (!user) {
      return { success: false, error: "المستخدم غير موجود" };
    }

    await createSessionCookie(user);

    const targetPath = ROLE_ROUTE_PERMISSIONS[user.role].defaultRedirect;
    return { success: true, targetPath };
  } catch (error: any) {
    console.error("switchDemoUserAction error:", error);
    return { success: false, error: error?.message || "فشل تغيير الصلاحية" };
  }
}


import { db } from "@/db";
import { users, accounts, agencies } from "@/db/schema";
import { eq } from "drizzle-orm";

/**
 * تسجيل الدخول التقليدي بالبريد وكلمة المرور
 */
export async function loginWithCredentialsAction(
  formData: FormData
): Promise<{ success?: boolean; targetPath?: string; error?: string }> {
  const email = formData.get("email")?.toString().trim().toLowerCase();
  const password = formData.get("password")?.toString();

  if (!email || !password) {
    return { error: "يرجى إدخال البريد الإلكتروني وكلمة المرور" };
  }

  // 1. التحقق من الحساب في قاعدة البيانات أولاً (للمكاتب الخارجية والموظفين الفعليين)
  try {
    const [dbUser] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (dbUser) {
      if (!dbUser.isActive) {
        return { error: "تم إيقاف هذا الحساب مؤقتاً. يرجى مراجعة إدارة مكتب كفاءة." };
      }

      const [account] = await db
        .select()
        .from(accounts)
        .where(eq(accounts.userId, dbUser.id))
        .limit(1);

      if (account && account.password === password) {
        let agencyName: string | undefined = undefined;
        if (dbUser.agencyId) {
          const [agency] = await db
            .select({ nameAr: agencies.nameAr, nameEn: agencies.nameEn })
            .from(agencies)
            .where(eq(agencies.id, dbUser.agencyId))
            .limit(1);
          agencyName = agency?.nameEn || agency?.nameAr;
        }

        await createSessionCookie({
          id: dbUser.id,
          name: dbUser.name,
          email: dbUser.email,
          role: dbUser.role as UserRole,
          agencyId: dbUser.agencyId,
          agencyName,
          image: dbUser.image,
          permissions: (dbUser.permissions as any) || undefined,
        });

        const targetPath =
          ROLE_ROUTE_PERMISSIONS[dbUser.role as UserRole]?.defaultRedirect ||
          "/admin";
        return { success: true, targetPath };
      } else {
        return { error: "كلمة المرور غير صحيحة. يرجى التحقق والمحاولة مجدداً." };
      }
    }
  } catch (dbErr) {
    console.error("Database user authentication lookup error:", dbErr);
  }

  // 2. التحقق من الحسابات التجريبية الافتراضية
  const matchedRole = (Object.keys(DEMO_USERS) as UserRole[]).find(
    (r) => DEMO_USERS[r].email.toLowerCase() === email
  );

  if (matchedRole && password === "password123") {
    const user = DEMO_USERS[matchedRole];
    await createSessionCookie(user);
    const targetPath = ROLE_ROUTE_PERMISSIONS[user.role].defaultRedirect;
    return { success: true, targetPath };
  }

  // 3. السماح بكلمات المرور الإدارية التجريبية
  if (password.length >= 6 && email.endsWith("@kafaa.sa")) {
    await createSessionCookie({
      id: `usr_${Date.now()}`,
      name: email.split("@")[0],
      email: email,
      role: "admin",
      image: null,
    });
    return { success: true, targetPath: "/admin" };
  }

  return { error: "البريد الإلكتروني أو كلمة المرور غير صحيحة." };
}

/**
 * تسجيل الخروج
 */
export async function logoutAction(): Promise<{ success: boolean }> {
  try {
    await destroySessionCookie();
    return { success: true };
  } catch {
    return { success: false };
  }
}
