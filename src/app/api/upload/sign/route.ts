import { randomUUID } from "node:crypto";
import { getCurrentSession } from "@/lib/auth/session";
import { bucketName, createPresignedPutUrl, isPublicR2Configured } from "@/lib/r2";
import {
  BodySizeError,
  readBoundedBody,
  validateDeclaredUpload,
} from "@/lib/security/media-policy";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { isSameOriginRequest } from "@/lib/security/request-origin";
import { signUploadTicket } from "@/lib/security/upload-ticket";
import { isPrivateR2Configured, storageBucket } from "@/lib/security/worker-media";
import { canUploadMedia } from "@/lib/security/worker-media-access";

const noStore = { "Cache-Control": "no-store" };
const PRESIGNED_URL_TTL_SECONDS = 120;
const TICKET_TTL_MS = 5 * 60_000;

export async function POST(request: Request) {
  const user = await getCurrentSession();
  if (!user || user.role === "client") {
    return Response.json({ error: "يرجى تسجيل الدخول" }, { status: 401, headers: noStore });
  }
  if (!isSameOriginRequest(request)) {
    return Response.json({ error: "طلب غير مصرح" }, { status: 403, headers: noStore });
  }

  const rate = await enforceRateLimit({ namespace: "upload_sign", identifier: user.id, limit: 40, windowMs: 60_000 });
  if (!rate.allowed) {
    return Response.json({ error: "تجاوزت عدد محاولات الرفع" }, { status: 429, headers: noStore });
  }

  try {
    const rawBytes = await readBoundedBody(request.body, 8 * 1024, request.headers.get("content-length"), 10_000);
    const body = JSON.parse(rawBytes.toString("utf8")) as {
      folder?: unknown;
      filename?: unknown;
      contentType?: unknown;
      sizeBytes?: unknown;
    };

    const filename = typeof body.filename === "string" ? body.filename.trim() : "";
    const declaredType = typeof body.contentType === "string" ? body.contentType.trim() : "";
    const sizeBytes = typeof body.sizeBytes === "number" ? body.sizeBytes : Number(body.sizeBytes);

    if (typeof body.folder !== "string") {
      return Response.json({ error: "فئة الملف غير صالحة" }, { status: 400, headers: noStore });
    }

    const declared = validateDeclaredUpload(body.folder as never, filename, declaredType, sizeBytes);
    if (!declared.ok) {
      return Response.json({ error: declared.error }, { status: declared.status, headers: noStore });
    }

    if (!canUploadMedia(user, declared.policy.category)) {
      return Response.json({ error: "صلاحية الرفع غير متاحة" }, { status: 403, headers: noStore });
    }

    const r2Ready = declared.policy.private ? isPrivateR2Configured() : isPublicR2Configured();
    if (!r2Ready) {
      return Response.json(
        {
          success: false,
          directUploadAvailable: false,
          error: "التخزين السحابي المباشر غير مهيأ حالياً",
        },
        { status: 503, headers: noStore },
      );
    }

    const targetBucket = declared.policy.private ? storageBucket()! : bucketName;
    const objectKey = declared.policy.private
      ? randomUUID()
      : `${declared.policy.category}/${randomUUID()}.${declared.extension}`;
    const cacheControl = declared.policy.private ? "private, no-store" : undefined;

    const uploadUrl = await createPresignedPutUrl({
      bucket: targetBucket,
      key: objectKey,
      contentType: declared.contentType,
      contentLength: sizeBytes,
      cacheControl,
      expiresInSeconds: PRESIGNED_URL_TTL_SECONDS,
    });

    const ticket = signUploadTicket({
      userId: user.id,
      category: declared.policy.category,
      bucket: targetBucket,
      objectKey,
      contentType: declared.contentType,
      expectedSize: sizeBytes,
      isPrivate: declared.policy.private,
      exp: Date.now() + TICKET_TTL_MS,
    });

    const headers: Record<string, string> = {
      "Content-Type": declared.contentType,
      ...(cacheControl ? { "Cache-Control": cacheControl } : {}),
    };

    return Response.json(
      {
        success: true,
        directUploadAvailable: true,
        uploadUrl,
        method: "PUT",
        headers,
        ticket,
        expiresInSeconds: PRESIGNED_URL_TTL_SECONDS,
      },
      { headers: noStore },
    );
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof BodySizeError
            ? "الطلب يتجاوز الحد المسموح"
            : error instanceof SyntaxError || error instanceof TypeError
              ? "بيانات طلب الرفع غير صالحة"
              : "تعذر تجهيز رابط الرفع الموقع",
      },
      {
        status: error instanceof BodySizeError ? 413 : error instanceof SyntaxError || error instanceof TypeError ? 400 : 503,
        headers: noStore,
      },
    );
  }
}
