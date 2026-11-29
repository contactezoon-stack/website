import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { getCurrentSession } from "@/lib/auth/session";
import { recordSystemAudit } from "@/lib/audit";
import { uploadBufferToR2 } from "@/lib/r2";
import { BodySizeError, getMediaPolicy, MAX_UPLOAD_BODY, readMultipart, validateMedia } from "@/lib/security/media-policy";
import { canUploadMedia } from "@/lib/security/worker-media-access";
import { storeWorkerMedia } from "@/lib/security/worker-media";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { isSameOriginRequest } from "@/lib/security/request-origin";

export async function POST(request: Request) {
  const user = await getCurrentSession();
  if (!user || user.role === "client") return Response.json({ error: "يرجى تسجيل الدخول" }, { status: 401 });
  if (!isSameOriginRequest(request)) return Response.json({ error: "طلب غير مصرح" }, { status: 403 });
  const rate = await enforceRateLimit({ namespace: "upload", identifier: user.id, limit: 40, windowMs: 60_000 });
  if (!rate.allowed) return Response.json({ error: "تجاوزت عدد محاولات الرفع" }, { status: 429 });

  try {
    const form = await readMultipart(request, MAX_UPLOAD_BODY);
    const folder = getMediaPolicy(form.get("folder"));
    if (!folder) return Response.json({ error: "فئة الملف غير صالحة" }, { status: 400 });
    if (!canUploadMedia(user, folder.category)) return Response.json({ error: "صلاحية الرفع غير متاحة" }, { status: 403 });

    const file = form.get("file");
    if (!(file instanceof File) || !file.size) return Response.json({ error: "اختر ملفًا صالحًا" }, { status: 400 });
    if (file.size > folder.maxBytes) return Response.json({ error: "حجم الملف أكبر من الحد المسموح" }, { status: 413 });
    const buffer = Buffer.from(await file.arrayBuffer());
    const detected = validateMedia(folder.category, file.name, file.type, buffer);
    if (!detected) return Response.json({ error: "نوع الملف أو محتواه غير مدعوم" }, { status: 415 });

    let result;
    if (folder.private) {
      result = await storeWorkerMedia({ userId: user.id, category: folder.category, contentType: detected.contentType, buffer });
    } else {
      const name = randomUUID() + "." + detected.extension;
      const key = folder.category + "/" + name;
      try {
        result = await uploadBufferToR2({ key, buffer, contentType: detected.contentType });
      } catch (error) {
        if (process.env.NODE_ENV === "production") throw error;
        const targetDir = join(process.cwd(), "public", "uploads", folder.category);
        await mkdir(targetDir, { recursive: true });
        await writeFile(join(targetDir, name), buffer, { flag: "wx" });
        result = { key, publicUrl: "/api/local-media/" + key };
      }
    }
    await recordSystemAudit({ userId: user.id, action: "media.upload", entityType: folder.category, entityId: result.key });
    return Response.json({ success: true, ...result }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return Response.json({ error: error instanceof BodySizeError ? "حجم الملف أكبر من الحد المسموح" : "تعذر رفع الملف" },
      { status: error instanceof BodySizeError ? 413 : error instanceof TypeError ? 400 : 503 });
  }
}
