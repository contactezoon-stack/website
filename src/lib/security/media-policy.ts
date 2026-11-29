const MiB = 1024 * 1024;
const imageTypes = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" } as const;
const videoTypes = { mp4: "video/mp4", mov: "video/quicktime", webm: "video/webm" } as const;
const fontTypes = { woff: "font/woff", woff2: "font/woff2", ttf: "font/ttf", otf: "font/otf" } as const;
const documents = { ...imageTypes, pdf: "application/pdf" } as const;

const mediaPolicy = {
  "personal-photos": { maxBytes: 10 * MiB, files: imageTypes, private: true },
  "standing-photos": { maxBytes: 10 * MiB, files: imageTypes, private: true },
  "passport-scans": { maxBytes: 10 * MiB, files: imageTypes, private: true },
  "worker-videos": { maxBytes: 50 * MiB, files: videoTypes, private: true },
  "contract-docs": { maxBytes: 15 * MiB, files: documents, private: true },
  "hero-banners": { maxBytes: 10 * MiB, files: imageTypes, private: false },
  "brand-fonts": { maxBytes: 10 * MiB, files: fontTypes, private: false },
} satisfies Record<string, { maxBytes: number; files: Readonly<Record<string, string>>; private: boolean }>;

export type MediaCategory = keyof typeof mediaPolicy;
export const MAX_UPLOAD_BODY = 51 * MiB;
export const MAX_DOCUMENT_BODY = 16 * MiB;
export const DIRECT_UPLOAD_PROXY_THRESHOLD_BYTES = 4 * MiB;

export function getMediaPolicy(value: unknown) {
  if (typeof value !== "string" || !Object.hasOwn(mediaPolicy, value)) return null;
  const category = value as MediaCategory;
  return { category, ...mediaPolicy[category], files: mediaPolicy[category].files as Readonly<Record<string, string>> };
}

export function validateDeclaredUpload(
  category: MediaCategory,
  filename: string,
  declaredType: string,
  sizeBytes: number,
):
  | { ok: true; extension: string; contentType: string; policy: NonNullable<ReturnType<typeof getMediaPolicy>> }
  | { ok: false; status: 400 | 413 | 415; error: string } {
  const policy = getMediaPolicy(category);
  if (!policy) {
    return { ok: false, status: 400, error: "فئة الملف غير صالحة" };
  }
  if (!Number.isInteger(sizeBytes) || sizeBytes <= 0) {
    return { ok: false, status: 400, error: "اختر ملفًا صالحًا" };
  }
  if (sizeBytes > policy.maxBytes) {
    return { ok: false, status: 413, error: "حجم الملف أكبر من الحد المسموح" };
  }
  const extension = filename.split(".").pop()?.toLowerCase() ?? "";
  if (!Object.hasOwn(policy.files, extension)) {
    return { ok: false, status: 415, error: "نوع الملف غير مدعوم" };
  }
  const contentType = policy.files[extension];
  const claims = declaredType.toLowerCase().trim();
  if (
    claims &&
    claims !== contentType &&
    claims !== "application/octet-stream" &&
    !(contentType.startsWith("font/") && claims.startsWith("application/font-"))
  ) {
    return { ok: false, status: 415, error: "نوع الملف المعلن لا يطابق الامتداد" };
  }
  return { ok: true, extension, contentType, policy };
}

export function matchesMagicBytesParts(
  head: Buffer,
  tail: Buffer | null,
  totalLength: number,
  contentType: string,
): boolean {
  const text = (start: number, end: number) => head.toString("ascii", start, end);
  switch (contentType) {
    case "image/jpeg":
      return (
        totalLength > 4 &&
        head.length >= 3 &&
        head.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) &&
        Boolean(tail && tail.length >= 2 && tail.readUInt16BE(tail.length - 2) === 0xffd9)
      );
    case "image/png":
      return (
        totalLength >= 24 &&
        head.length >= 8 &&
        head.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
      );
    case "image/webp":
      return totalLength >= 16 && head.length >= 12 && text(0, 4) === "RIFF" && text(8, 12) === "WEBP";
    case "application/pdf":
      return totalLength >= 12 && head.length >= 5 && text(0, 5) === "%PDF-";
    case "video/mp4":
    case "video/quicktime":
      return totalLength >= 16 && head.length >= 8 && text(4, 8) === "ftyp";
    case "video/webm":
      return totalLength >= 8 && head.length >= 4 && head.readUInt32BE(0) === 0x1a45dfa3;
    case "font/woff":
      return totalLength >= 44 && head.length >= 4 && text(0, 4) === "wOFF";
    case "font/woff2":
      return totalLength >= 48 && head.length >= 4 && text(0, 4) === "wOF2";
    case "font/ttf":
      return totalLength >= 12 && head.length >= 4 && head.readUInt32BE(0) === 0x00010000;
    case "font/otf":
      return totalLength >= 12 && head.length >= 4 && text(0, 4) === "OTTO";
    default:
      return false;
  }
}

function matchesSignature(buffer: Buffer, type: string) {
  const tail = buffer.length >= 2 ? buffer.subarray(buffer.length - 2) : null;
  return matchesMagicBytesParts(buffer, tail, buffer.length, type);
}

export function validateMedia(category: MediaCategory, filename: string, declaredType: string, bytes: Buffer) {
  const check = validateDeclaredUpload(category, filename, declaredType, bytes.length);
  if (!check.ok) return null;
  return matchesSignature(bytes, check.contentType)
    ? { extension: check.extension, contentType: check.contentType }
    : null;
}

export class BodySizeError extends Error {}

export async function readBoundedBody(stream: ReadableStream<Uint8Array> | null, maxBytes: number, contentLength: string | null, timeoutMs = 30_000) {
  if (contentLength && (!/^\d+$/.test(contentLength) || Number(contentLength) > maxBytes)) {
    throw new BodySizeError("Request exceeds the allowed size");
  }
  if (!stream) return Buffer.alloc(0);
  const reader = stream.getReader();
  const timeout = AbortSignal.timeout(timeoutMs);
  const cancel = () => { void reader.cancel().catch(() => {}); };
  timeout.addEventListener("abort", cancel, { once: true });
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      timeout.throwIfAborted();
      if (done) return Buffer.concat(chunks, size);
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        throw new BodySizeError("Request exceeds the allowed size");
      }
      chunks.push(value);
    }
  } finally {
    timeout.removeEventListener("abort", cancel);
    reader.releaseLock();
  }
}

export async function readMultipart(request: Request, maxBytes: number) {
  const type = request.headers.get("content-type") ?? "";
  if (!type.toLowerCase().startsWith("multipart/form-data;")) throw new TypeError("Expected multipart form data");
  const bytes = await readBoundedBody(request.body, maxBytes, request.headers.get("content-length"));
  return new Response(new Uint8Array(bytes), { headers: { "Content-Type": type } }).formData();
}
