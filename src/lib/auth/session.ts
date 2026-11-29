import { cookies } from "next/headers";
import { randomBytes } from "crypto";
import { SessionUser, UserRole, UserCustomPermissions } from "./roles";
import { db } from "@/db";
import { users, sessions, agencies } from "@/db/schema";
import { and, eq, gt } from "drizzle-orm";
import { signSessionPayload, verifySessionToken } from "./cookie-sign";

export const AUTH_COOKIE_NAME = "kafaa_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

/**
 * قراءة جلسة المستخدم الحالي مع التحقق التشفيري من الكوكي وفحص جدول sessions وحالة الحساب في قاعدة البيانات
 */
export async function getCurrentSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  if (!sessionCookie) {
    return null;
  }

  const verified = await verifySessionToken(sessionCookie);
  if (!verified) {
    return null;
  }

  try {
    const [row] = await db
      .select({
        sessionId: sessions.id,
        expiresAt: sessions.expiresAt,
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        agencyId: users.agencyId,
        image: users.image,
        isActive: users.isActive,
        permissions: users.permissions,
      })
      .from(sessions)
      .innerJoin(users, eq(sessions.userId, users.id))
      .where(
        and(
          eq(sessions.id, verified.sid),
          eq(sessions.token, verified.token),
          eq(sessions.userId, verified.id),
          gt(sessions.expiresAt, new Date())
        )
      )
      .limit(1);

    if (!row || !row.isActive) {
      return null;
    }

    let agencyName: string | null = null;
    if (row.role === "external_agency" && !row.agencyId) return null;
    if (row.agencyId) {
      const [ag] = await db
        .select({ nameAr: agencies.nameAr, nameEn: agencies.nameEn, isBlocked: agencies.isBlocked })
        .from(agencies)
        .where(eq(agencies.id, row.agencyId))
        .limit(1);
      if (row.role === "external_agency" && (!ag || ag.isBlocked)) return null;
      agencyName = ag?.nameEn || ag?.nameAr || null;
    }

    return {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role as UserRole,
      agencyId: row.agencyId,
      agencyName,
      image: row.image,
      permissions: (row.permissions as UserCustomPermissions) || undefined,
    };
  } catch (dbErr) {
    console.error("Session verification error:", dbErr);
    return null;
  }
}

/**
 * تسجيل الدخول وإنشاء جلسة موثقة في قاعدة البيانات مع كوكي موقعة HMAC-SHA256
 */
export async function createSessionCookie(user: SessionUser) {
  const cookieStore = await cookies();
  const sid = `ses_${randomBytes(16).toString("hex")}`;
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await db.insert(sessions).values({
    id: sid,
    userId: user.id,
    token,
    expiresAt,
  });

  const signedValue = await signSessionPayload({
    sid,
    token,
    id: user.id,
    role: user.role,
    exp: expiresAt.getTime(),
  });

  cookieStore.set(AUTH_COOKIE_NAME, signedValue, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

/**
 * تسجيل الخروج وإبطال الجلسة من قاعدة البيانات وحذف الكوكي
 */
export async function destroySessionCookie() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  if (sessionCookie) {
    const verified = await verifySessionToken(sessionCookie);
    if (verified) {
      try {
        await db
          .delete(sessions)
          .where(
            and(
              eq(sessions.id, verified.sid),
              eq(sessions.token, verified.token)
            )
          );
      } catch (err) {
        console.warn("Could not delete DB session during logout:", err);
      }
    }
  }

  cookieStore.delete(AUTH_COOKIE_NAME);
}
