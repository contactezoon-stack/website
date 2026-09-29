import { NextRequest, NextResponse } from "next/server";
import { DEMO_STAFF_USERS, AUTH_COOKIE_NAME } from "@/lib/auth/session";
import { ROLE_ROUTE_PERMISSIONS } from "@/lib/auth/roles";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId") || "usr_admin_01";

    const user = DEMO_STAFF_USERS.find((u) => u.id === userId) || DEMO_STAFF_USERS[0];
    const targetPath = ROLE_ROUTE_PERMISSIONS[user.role]?.defaultRedirect || "/admin";

    const serialized = encodeURIComponent(JSON.stringify(user));
    const redirectUrl = new URL(targetPath, request.url);

    const response = NextResponse.redirect(redirectUrl);
    response.cookies.set(AUTH_COOKIE_NAME, serialized, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("Error in switch route handler:", error);
    return NextResponse.redirect(new URL("/admin", request.url));
  }
}
