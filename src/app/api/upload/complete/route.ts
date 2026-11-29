import { getCurrentSession } from "@/lib/auth/session";
import { recordSystemAudit } from "@/lib/audit";
import { bucketName, deleteR2Object, inspectR2ObjectSignature, publicDomain } from "@/lib/r2";
import { BodySizeError, getMediaPolicy, matchesMagicBytesParts, readBoundedBody } from "@/lib/security/media-policy";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { isSameOriginRequest } from "@/lib/security/request-origin";
import { verifyUploadTicket } from "@/lib/security/upload-ticket";
import { registerWorkerMediaRecord, storageBucket } from "@/lib/security/worker-media";
import { canUploadMedia } from "@/lib/security/worker-media-access";

const noStore = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  const user = await getCurrentSession();
  if (!user || user.role === "client") {
    return Response.json({ error: "يرجى تسجيل الدخول" }, { status: 401, headers: noStore });
  }
  if (!isSameOriginRequest(request)) {
    return Response.json({ error: "طلب غير مصرح" }, { status: 403, headers: noStore });
  }

  const rate = await enforceRateLimit({ namespace: "upload_complete", identifier: user.id, limit: 40, windowMs: 60_000 });
  if (!rate.allowed) {
    return Response.json({ error: "تجاوزت عدد محاولات الرفع" }, { status: 429, headers: noStore });
  }

  try {
    const rawBytes = await readBoundedBody(request.body, 8 * 1024, request.headers.get("content-length"), 10_000);
    const body = JSON.parse(rawBytes.toString("utf8")) as { ticket?: unknown };

    const ticket = verifyUploadTicket(typeof body.ticket === "string" ? body.ticket : "");
    if (!ticket || ticket.userId !== user.id) {
      return Response.json({ error: "تذكرة الرفع غير صالحة أو منتهية" }, { status: 403, headers: noStore });
    }

    const policy = getMediaPolicy(ticket.category);
    if (!policy || !canUploadMedia(user, policy.category) || policy.private !== ticket.isPrivate) {
      return Response.json({ error: "صلاحية الرفع غير متاحة" }, { status: 403, headers: noStore });
    }

    const expectedBucket = ticket.isPrivate ? storageBucket() : bucketName;
    if (!expectedBucket || ticket.bucket !== expectedBucket) {
      return Response.json({ error: "حوض التخزين غير مطابق للسياسة" }, { status: 403, headers: noStore });
    }

    const { actualSize, head, tail } = await inspectR2ObjectSignature(
      ticket.bucket,
      ticket.objectKey,
      ticket.contentType,
    );

    if (actualSize <= 0 || actualSize > policy.maxBytes || actualSize !== ticket.expectedSize) {
      await deleteR2Object(ticket.bucket, ticket.objectKey);
      return Response.json({ error: "حجم الملف المرفوع لا يطابق التصريح المعتمد" }, { status: 413, headers: noStore });
    }

    if (!matchesMagicBytesParts(head, tail, actualSize, ticket.contentType)) {
      await deleteR2Object(ticket.bucket, ticket.objectKey);
      return Response.json({ error: "محتوى الملف المرفوع لا يطابق الصيغة المسموحة" }, { status: 415, headers: noStore });
    }

    let result: { key: string; publicUrl: string };
    if (ticket.isPrivate) {
      result = await registerWorkerMediaRecord({
        id: ticket.objectKey,
        userId: user.id,
        category: ticket.category,
        contentType: ticket.contentType,
        bytes: actualSize,
      });
    } else {
      if (!publicDomain) {
        return Response.json({ error: "نطاق التخزين العام غير مهيأ" }, { status: 503, headers: noStore });
      }
      result = {
        key: ticket.objectKey,
        publicUrl: `${publicDomain.replace(/\/$/, "")}/${ticket.objectKey}`,
      };
    }

    await recordSystemAudit({
      userId: user.id,
      action: "media.upload.direct",
      entityType: ticket.category,
      entityId: result.key,
    });

    return Response.json({ success: true, ...result }, { headers: noStore });
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof BodySizeError
            ? "حجم الطلب يتجاوز الحد المسموح"
            : error instanceof SyntaxError || error instanceof TypeError
              ? "بيانات التأكيد غير صالحة"
              : "تعذر التحقق من الملف المرفوع",
      },
      {
        status: error instanceof BodySizeError ? 413 : error instanceof SyntaxError || error instanceof TypeError ? 400 : 503,
        headers: noStore,
      },
    );
  }
}
