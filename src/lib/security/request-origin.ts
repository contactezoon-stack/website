export function isSameOriginRequest(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const expected = URL.parse(process.env.NEXT_PUBLIC_SITE_URL ?? "")?.origin;
  return origin === new URL(request.url).origin || origin === expected;
}
