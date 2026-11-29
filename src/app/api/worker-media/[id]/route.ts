import { getCurrentSession } from "@/lib/auth/session";
import { canReadWorkerMedia, MEDIA_ID_PATTERN } from "@/lib/security/worker-media-access";
import { getWorkerMediaRecord, readWorkerMedia } from "@/lib/security/worker-media";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!MEDIA_ID_PATTERN.test(id)) return new Response(null, { status: 404 });
  try {
    const record = await getWorkerMediaRecord(id);
    if (!record) return new Response(null, { status: 404 });
    const { media, worker } = record;
    if (!canReadWorkerMedia(null, media, worker) && !canReadWorkerMedia(await getCurrentSession(), media, worker)) {
      return new Response(null, { status: 404 });
    }
    const requestedRange = media.category === "worker-videos" ? request.headers.get("range") : null;
    if (requestedRange && !/^bytes=(?:\d+-\d*|-\d+)$/.test(requestedRange)) {
      return new Response(null, { status: 416 });
    }
    const { body, contentRange } = await readWorkerMedia(id, requestedRange);
    const headers = new Headers({
      "Content-Type": media.contentType,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Cross-Origin-Resource-Policy": "same-origin",
      "Content-Security-Policy": "sandbox; default-src 'none'",
    });
    if (media.contentType === "application/pdf") headers.set("Content-Disposition", 'attachment; filename="document.pdf"');
    if (contentRange) {
      headers.set("Content-Range", contentRange);
      headers.set("Accept-Ranges", "bytes");
    }
    return new Response(body, { status: contentRange ? 206 : 200, headers });
  } catch {
    return new Response(null, { status: 404 });
  }
}
