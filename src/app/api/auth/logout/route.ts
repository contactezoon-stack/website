import { destroySessionCookie } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return new Response(null, { status: 403 });

  await destroySessionCookie();
  return new Response(null, {
    status: 303,
    headers: { Location: "/admin/login", "Cache-Control": "no-store" },
  });
}
