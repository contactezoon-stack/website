"use server";

import { redirect } from "next/navigation";
import { createSessionCookie, destroySessionCookie, DEMO_USERS, DEMO_STAFF_USERS } from "./session";
import { UserRole, ROLE_ROUTE_PERMISSIONS } from "./roles";

/**
 * تسجيل الدخول التجريبي السريع بنقرة زر (للمعاينة واختبار الأدوار)
 */
export async function quickDemoLoginAction(role: UserRole) {
  const user = DEMO_USERS[role];
  if (!user) {
    throw new Error("Invalid role selected");
  }

  await createSessionCookie(user);

  const targetPath = ROLE_ROUTE_PERMISSIONS[role].defaultRedirect;
  redirect(targetPath);
}

/**
 * تبديل الموظف أو المستخدم التجريبي بالمعرف (لاختبار سيناريو استلام موظفين متعددين)
 */
export async function switchDemoUserAction(userId: string) {
  const user = DEMO_STAFF_USERS.find((u) => u.id === userId);
  if (!user) {
    throw new Error("User not found");
  }

  await createSessionCookie(user);

  const targetPath = ROLE_ROUTE_PERMISSIONS[user.role].defaultRedirect;
  redirect(targetPath);
}


/**
 * تسجيل الدخول التقليدي بالبريد وكلمة المرور
 */
export async function loginWithCredentialsAction(formData: FormData) {
  const email = formData.get("email")?.toString().trim().toLowerCase();
  const password = formData.get("password")?.toString();

  if (!email || !password) {
    return { error: "يرجى إدخال البريد الإلكتروني وكلمة المرور" };
  }

  // في هذه المرحلة نقارن مع الحسابات الافتراضية
  const matchedRole = (Object.keys(DEMO_USERS) as UserRole[]).find(
    (r) => DEMO_USERS[r].email.toLowerCase() === email
  );

  if (!matchedRole) {
    // إذا لم يطابق بريداً مسجلاً، نسجله كـ admin افتراضياً إن كانت كلمة المرور صحيحة
    if (password.length >= 6) {
      await createSessionCookie({
        id: `usr_${Date.now()}`,
        name: email.split("@")[0],
        email: email,
        role: "admin",
        image: null,
      });
      redirect("/admin");
    }
    return { error: "بيانات الدخول غير صحيحة، أو كلمة المرور قصيرة" };
  }

  const user = DEMO_USERS[matchedRole];
  await createSessionCookie(user);

  const targetPath = ROLE_ROUTE_PERMISSIONS[user.role].defaultRedirect;
  redirect(targetPath);
}

/**
 * تسجيل الخروج
 */
export async function logoutAction() {
  await destroySessionCookie();
  redirect("/admin/login");
}
