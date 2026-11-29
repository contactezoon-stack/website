import { getCurrentSession } from "@/lib/auth/session";
import { recordSystemAudit } from "@/lib/audit";
import { parseMusanedText, extractTextFromPdfBuffer, extractImagesFromPdfBuffer } from "@/lib/parsers/musaned";
import { BodySizeError, MAX_DOCUMENT_BODY, readBoundedBody, readMultipart, validateMedia } from "@/lib/security/media-policy";
import { canUploadMedia, getWorkerMediaId } from "@/lib/security/worker-media-access";
import { getWorkerMediaRecord, readWorkerMediaBuffer, storeWorkerMedia } from "@/lib/security/worker-media";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { isSameOriginRequest } from "@/lib/security/request-origin";

const MAX_TEXT = 100_000;
const noStore = { "Cache-Control": "no-store" };

async function attachExtractedImages(
  userId: string,
  data: ReturnType<typeof parseMusanedText>,
  portrait: Buffer | null,
  passport: Buffer | undefined,
) {
  if (passport) {
    const passMime = passport[0] === 0x89 ? "image/png" : "image/jpeg";
    const passName = passport[0] === 0x89 ? "passport.png" : "passport.jpg";
    if (validateMedia("passport-scans", passName, passMime, passport)) {
      data.passportPhotoUrl = (
        await storeWorkerMedia({ userId, category: "passport-scans", contentType: passMime, buffer: passport })
      ).publicUrl;
    }
  }
  if (portrait) {
    const portMime = portrait[0] === 0x89 ? "image/png" : "image/jpeg";
    const portName = portrait[0] === 0x89 ? "portrait.png" : "portrait.jpg";
    if (validateMedia("personal-photos", portName, portMime, portrait)) {
      data.personalPhotoUrl = (
        await storeWorkerMedia({ userId, category: "personal-photos", contentType: portMime, buffer: portrait })
      ).publicUrl;
    }
  }
}

export async function POST(request: Request) {
  const user = await getCurrentSession();
  if (!user) return Response.json({ success: false, error: "يرجى تسجيل الدخول" }, { status: 401 });
  if (!canUploadMedia(user, "contract-docs") || !isSameOriginRequest(request)) {
    return Response.json({ success: false, error: "غير مصرح بتحليل السيرة" }, { status: 403 });
  }
  const rate = await enforceRateLimit({ namespace: "musaned", identifier: user.id, limit: 18, windowMs: 60_000 });
  if (!rate.allowed) return Response.json({ success: false, error: "تجاوزت عدد محاولات التحليل" }, { status: 429 });

  try {
    if (request.headers.get("content-type")?.startsWith("application/json")) {
      const bytes = await readBoundedBody(request.body, MAX_TEXT * 4, request.headers.get("content-length"));
      const body = JSON.parse(bytes.toString("utf8"));
      const rawText = typeof body?.text === "string" ? body.text : "";
      const id = typeof body?.pdfUrl === "string" ? getWorkerMediaId(body.pdfUrl) : null;

      let resolvedText = rawText;
      let portrait: Buffer | null = null;
      let passport: Buffer | undefined;
      let verifiedPdfUrl = "";

      if (id) {
        const record = await getWorkerMediaRecord(id);
        if (record?.media.ownerId === user.id && record.media.category === "contract-docs" && !record.worker) {
          verifiedPdfUrl = body.pdfUrl;
          if (record.media.contentType === "application/pdf") {
            const pdfBuffer = await readWorkerMediaBuffer(id, 15 * 1024 * 1024).catch(() => null);
            if (pdfBuffer) {
              if (!resolvedText.trim() || resolvedText.trim().length < 20) {
                const streamText = extractTextFromPdfBuffer(pdfBuffer).trim();
                if (streamText.length > 20) resolvedText = streamText.slice(0, MAX_TEXT);
              }
              const images = extractImagesFromPdfBuffer(pdfBuffer);
              portrait = images.personalPhotoBuffer;
              passport = images.passportPhotoBuffer ?? undefined;
            }
          }
        }
      }

      if (!resolvedText.trim() || resolvedText.length > MAX_TEXT) {
        return Response.json(
          {
            success: false,
            error: "نص السيرة غير صالح أو تعذر استخراجه تلقائياً. يرجى لصق النص يدوياً.",
            ...(verifiedPdfUrl ? { fileUrl: verifiedPdfUrl, requiresManualPaste: true } : {}),
          },
          { status: verifiedPdfUrl ? 422 : 400, headers: noStore },
        );
      }

      const data = parseMusanedText(resolvedText);
      if (verifiedPdfUrl) {
        data.uploadedCvPdfUrl = verifiedPdfUrl;
      }

      if (!data.fullNameAr && !data.fullNameEn && !data.passportNumber && !data.workerNationalId) {
        return Response.json(
          {
            success: false,
            error: "تعذر استخراج بيانات السيرة. يرجى لصق النص يدوياً.",
            ...(verifiedPdfUrl ? { fileUrl: verifiedPdfUrl, requiresManualPaste: true } : {}),
          },
          { status: 422, headers: noStore },
        );
      }

      await attachExtractedImages(user.id, data, portrait, passport);

      return Response.json({ success: true, data, ...(verifiedPdfUrl ? { fileUrl: verifiedPdfUrl } : {}) }, { headers: noStore });
    }

    const form = await readMultipart(request, MAX_DOCUMENT_BODY);
    const file = form.get("file");
    const text = form.get("text");
    if ((file !== null && !(file instanceof File)) || (text !== null && (typeof text !== "string" || text.length > MAX_TEXT))
      || (!file && !text)) return Response.json({ success: false, error: "يرجى اختيار ملف أو لصق نص صالح" }, { status: 400 });

    let extractedText = typeof text === "string" ? text : "";
    let documentUrl = "";
    let portrait: Buffer | null = null;
    let passport: Buffer | undefined;
    if (file instanceof File) {
      if (file.size > 15 * 1024 * 1024) throw new BodySizeError();
      const buffer = Buffer.from(await file.arrayBuffer());
      const detected = validateMedia("contract-docs", file.name, file.type, buffer);
      if (!detected) return Response.json({ success: false, error: "نوع الوثيقة غير مدعوم" }, { status: 415 });

      if (detected.contentType === "application/pdf") {
        const streamText = extractTextFromPdfBuffer(buffer).trim();
        if (streamText.length > 20) extractedText = streamText.slice(0, MAX_TEXT);
        const images = extractImagesFromPdfBuffer(buffer);
        portrait = images.personalPhotoBuffer;
        passport = images.passportPhotoBuffer ?? undefined;
      }
      const document = await storeWorkerMedia({
        userId: user.id, category: "contract-docs", contentType: detected.contentType, buffer,
      });
      documentUrl = document.publicUrl;
      await recordSystemAudit({ userId: user.id, action: "media.import", entityType: "contract-docs", entityId: document.key });
    }

    const data = parseMusanedText(extractedText);
    if (documentUrl) data.uploadedCvPdfUrl = documentUrl;

    if (!data.fullNameAr && !data.fullNameEn && !data.passportNumber && !data.workerNationalId) {
      return Response.json({ success: false, error: "تعذر استخراج بيانات السيرة. يرجى لصق النص يدويًا.",
        fileUrl: documentUrl, requiresManualPaste: true }, { status: 422, headers: noStore });
    }

    await attachExtractedImages(user.id, data, portrait, passport);
    return Response.json({ success: true, data, fileUrl: documentUrl, rawExtractedLength: extractedText.length }, { headers: noStore });
  } catch (error) {
    return Response.json({ success: false, error: error instanceof BodySizeError ? "حجم الوثيقة أكبر من الحد المسموح" : "تعذرت معالجة سيرة مساند" },
      { status: error instanceof BodySizeError ? 413 : error instanceof SyntaxError || error instanceof TypeError ? 400 : 503, headers: noStore });
  }
}
