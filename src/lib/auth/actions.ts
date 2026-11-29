"use server";

import { createSessionCookie, destroySessionCookie } from "./session";
import { UserRole, UserCustomPermissions, ROLE_ROUTE_PERMISSIONS } from "./roles";
import { db } from "@/db";
import { users, accounts, agencies } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { verifyPassword } from "./password";
import { enforceRateLimit } from "@/lib/security/rate-limit";

/**
 * تسجيل الدخول بالبريد وكلمة المرور مع التحقق الصارم من قاعدة البيانات وتجزئة scrypt
 */
export async function loginWithCredentialsAction(
  formData: FormData
): Promise<{ success?: boolean; targetPath?: string; error?: string }> {
  const email = formData.get("email")?.toString().trim().toLowerCase();
  const password = formData.get("password")?.toString();

  if (!email || !password || email.length > 254 || password.length > 128) {
    return { error: "يرجى إدخال البريد الإلكتروني وكلمة المرور" };
  }

  const ipLimit = await enforceRateLimit({ namespace: "login:ip", limit: 30, windowMs: 15 * 60_000 });
  const rate = ipLimit.allowed
    ? await enforceRateLimit({ namespace: "login:account", perIdentity: true, identifier: email, limit: 10, windowMs: 15 * 60_000 })
    : ipLimit;
  if (!rate.allowed) return { error: `يرجى إعادة المحاولة بعد ${rate.retryAfterSec} ثانية.` };

  try {
    const [dbUser] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!dbUser) {
      return { error: "البريد الإلكتروني أو كلمة المرور غير صحيحة." };
    }

    if (!dbUser.isActive) {
      return { error: "تم إيقاف هذا الحساب مؤقتاً. يرجى مراجعة إدارة مكتب كفاءة." };
    }

    const [account] = await db
      .select()
      .from(accounts)
      .where(and(eq(accounts.userId, dbUser.id), eq(accounts.providerId, "credential")))
      .limit(1);

    if (!account || !verifyPassword(password, account.password)) {
      return { error: "البريد الإلكتروني أو كلمة المرور غير صحيحة." };
    }

    if (dbUser.role === "external_agency" && !dbUser.agencyId) return { error: "الحساب غير متاح." };
    let agencyName: string | undefined = undefined;
    if (dbUser.agencyId) {
      const [agency] = await db
        .select({ nameAr: agencies.nameAr, nameEn: agencies.nameEn, isBlocked: agencies.isBlocked })
        .from(agencies)
        .where(eq(agencies.id, dbUser.agencyId))
        .limit(1);
      if (dbUser.role === "external_agency" && (!agency || agency.isBlocked)) return { error: "الحساب غير متاح." };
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
      permissions: (dbUser.permissions as UserCustomPermissions) || undefined,
    });

    const targetPath =
      ROLE_ROUTE_PERMISSIONS[dbUser.role as UserRole]?.defaultRedirect ||
      "/admin";
    return { success: true, targetPath };
  } catch (dbErr) {
    console.error("Database user authentication lookup error:", dbErr);
    return { error: "تعذر التحقق من بيانات الدخول حالياً. يرجى المحاولة لاحقاً." };
  }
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
