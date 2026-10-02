import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isRouteAllowedForRole, SessionUser, ROLE_ROUTE_PERMISSIONS } from "@/lib/auth/roles";
import { AUTH_COOKIE_NAME } from "@/lib/auth/session";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // فحص ما إذا كان المسار يخص لوحة التحكم
  if (!pathname.startsWith("/admin")) {
    return NextResponse.next();
  }

  // قراءة كوكي الجلسة
  const sessionCookie = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  let user: SessionUser | null = null;

  if (sessionCookie) {
    try {
      user = JSON.parse(decodeURIComponent(sessionCookie)) as SessionUser;
    } catch {
      user = null;
    }
  }

  const isLoginPage = pathname === "/admin/login";

  // 1. إذا كان في صفحة تسجيل الدخول وهو مسجل بالفعل -> توجيهه للداش بورد
  if (isLoginPage) {
    if (user && user.role) {
      const target = ROLE_ROUTE_PERMISSIONS[user.role]?.defaultRedirect || "/admin";
      return NextResponse.redirect(new URL(target, request.url));
    }
    return NextResponse.next();
  }

  // 2. إذا لم يكن مسجل دخول وحاول دخول أي صفحة إدارية -> تحويل لصفحة الدخول
  if (!user || !user.role) {
    const loginUrl = new URL("/admin/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 3. صفحة غير مصرح (Unauthorized) لا نقوم بحجبها
  if (pathname === "/admin/unauthorized") {
    return NextResponse.next();
  }

  // 4. فحص الصلاحيات بحسب الدور والصلاحيات الفردية المخصصة (Granular & Role Guard)
  const isAllowed = isRouteAllowedForRole(pathname, user.role, user.permissions);
  if (!isAllowed) {
    // توجيه المستخدم لصفحة غير مصرح له أو لصفحته الافتراضية
    const unauthorizedUrl = new URL("/admin/unauthorized", request.url);
    unauthorizedUrl.searchParams.set("role", user.role);
    unauthorizedUrl.searchParams.set("deniedPath", pathname);
    return NextResponse.redirect(unauthorizedUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};

export default proxy;

