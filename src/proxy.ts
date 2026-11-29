import { NextResponse, type NextRequest } from "next/server";
import { verifySessionToken } from "@/lib/auth/cookie-sign";
import { isRouteAllowedForRole } from "@/lib/auth/roles";
import { buildContentSecurityPolicy } from "@/lib/security/csp";
import { isLegacySensitiveMediaPath } from "@/lib/security/worker-media-access";

const AUTH_COOKIE_NAME = "kafaa_admin_session";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (isLegacySensitiveMediaPath(pathname) || pathname === "/debug-last-uploaded.pdf") {
    return new NextResponse(null, { status: 404 });
  }

  const admin = pathname === "/admin" || pathname.startsWith("/admin/");
  if (!admin && /\.[a-z0-9]+$/i.test(pathname)) return NextResponse.next();
  if (admin && pathname !== "/admin/login" && pathname !== "/admin/reset-password") {
    const cookie = request.cookies.get(AUTH_COOKIE_NAME)?.value;
    const user = await verifySessionToken(cookie);
    if (!user) {
      const target = new URL("/admin/login", request.url);
      target.searchParams.set("callbackUrl", pathname);
      const response = NextResponse.redirect(target);
      if (cookie) response.cookies.delete(AUTH_COOKIE_NAME);
      return response;
    }
    if (pathname !== "/admin/unauthorized" && (user.role === "client"
      || (user.role === "external_agency" && !isRouteAllowedForRole(pathname, user.role)))) {
      return NextResponse.redirect(new URL("/admin/unauthorized", request.url));
    }
  }

  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const policy = buildContentSecurityPolicy(nonce, admin, process.env.NODE_ENV !== "production");
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", policy);
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", policy);
  if (admin) response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = { matcher: ["/((?!api/|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)"] };
