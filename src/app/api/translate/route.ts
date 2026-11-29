import { getCurrentSession } from "@/lib/auth/session";
import { hasModuleCapability, canManageInternalModule } from "@/lib/auth/roles";
import { translateText } from "@/lib/translate";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { BodySizeError, readBoundedBody } from "@/lib/security/media-policy";
import { isSameOriginRequest } from "@/lib/security/request-origin";

export async function POST(request: Request) {
  const user = await getCurrentSession();
  if (!user) return Response.json({ error: "يرجى تسجيل الدخول" }, { status: 401 });
  if ((!hasModuleCapability(user, "workers_add", "canEdit")
    && !hasModuleCapability(user, "workers_add", "canCreate")
    && !canManageInternalModule(user, "agencies", "canEdit")) || !isSameOriginRequest(request)) {
    return Response.json({ error: "غير مصرح باستخدام الترجمة" }, { status: 403 });
  }

  try {
    const rate = await enforceRateLimit({ namespace: "translation", identifier: user.id, limit: 25, windowMs: 60_000 });
    if (!rate.allowed) return Response.json({ error: "تجاوزت الحد المسموح للترجمة" }, { status: 429 });
    const bytes = await readBoundedBody(request.body, 24_000, request.headers.get("content-length"));
    const { text, from = "auto", to } = JSON.parse(bytes.toString("utf8"));
    if (typeof text !== "string" || !text.trim() || text.length > 4_000
      || (from !== "auto" && from !== "ar" && from !== "en") || (to !== "ar" && to !== "en")) {
      return Response.json({ error: "طلب الترجمة غير صالح" }, { status: 400 });
    }
    const translatedText = await translateText({ text, from, to });
    return Response.json({ originalText: text, translatedText, from, to }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return Response.json({ error: "تعذرت ترجمة النص" },
      { status: error instanceof BodySizeError ? 413 : error instanceof SyntaxError ? 400 : 503 });
  }
}
