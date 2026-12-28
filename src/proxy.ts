import { NextResponse, type NextRequest } from "next/server";
import { verifySessionToken } from "@/lib/auth/cookie-sign";
import { isRouteAllowedForRole } from "@/lib/auth/roles";
import { buildContentSecurityPolicy } from "@/lib/security/csp";
import { isLegacySensitiveMediaPath } from "@/lib/security/worker-media-access";
import { DESIGN_COOKIE, designPath, requestedDesign, usesDesignV2 } from "@/v2/switch";

const AUTH_COOKIE_NAME = "kafaa_admin_session";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (isLegacySensitiveMediaPath(pathname) || pathname === "/debug-last-uploaded.pdf") {
    return new NextResponse(null, { status: 404 });
  }

  // The new design is only reachable through its public addresses.
  if (pathname === "/v2" || (pathname.startsWith("/v2/") && !pathname.startsWith("/v2/img/"))) {
    return NextResponse.redirect(new URL(pathname.slice(3) || "/", request.url));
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
  const preview = admin ? null : requestedDesign(request.nextUrl.searchParams.get("design"));
  const v2 = !admin && usesDesignV2({
    preview: preview ?? requestedDesign(request.cookies.get(DESIGN_COOKIE)?.value),
    configured: process.env.SITE_DESIGN,
    locale: request.cookies.get("NEXT_LOCALE")?.value,
  }) ? designPath(pathname) : null;
  const target = request.nextUrl.clone();
  if (v2) target.pathname = v2;
  const response = v2
    ? NextResponse.rewrite(target, { request: { headers: requestHeaders } })
    : NextResponse.next({ request: { headers: requestHeaders } });
  if (preview) {
    response.cookies.set(DESIGN_COOKIE, preview, { path: "/", maxAge: 60 * 60 * 24 * 7, sameSite: "lax" });
  }
  response.headers.set("Content-Security-Policy", policy);
  if (admin) response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = { matcher: ["/((?!api/|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)"] };
