import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { workerCvs, workerMedia } from "@/db/schema";
import type { SessionUser } from "@/lib/auth/roles";
import { bucketName, hasValidR2Credentials, r2Client } from "@/lib/r2";
import { getWorkerMediaId, WORKER_MEDIA_PATH } from "./worker-media-access";
import type { MediaCategory } from "./media-policy";

const localStorage = () => join(process.cwd(), ".private-media");
const privateBucket = () => process.env.CLOUDFLARE_R2_PRIVATE_BUCKET_NAME?.trim();

export function storageBucket() {
  const name = privateBucket();
  if (name === bucketName) throw new Error("A separate private bucket is required");
  if (!name && process.env.NODE_ENV === "production") throw new Error("Private media storage is unavailable");
  return name;
}

export function isPrivateR2Configured(): boolean {
  const name = privateBucket();
  return Boolean(name && name !== bucketName && hasValidR2Credentials());
}

export async function registerWorkerMediaRecord(params: {
  id: string;
  userId: string;
  category: MediaCategory;
  contentType: string;
  bytes: number;
}) {
  await db.insert(workerMedia).values({
    id: params.id,
    ownerId: params.userId,
    category: params.category,
    contentType: params.contentType,
    bytes: params.bytes,
  });
  return { key: params.id, publicUrl: WORKER_MEDIA_PATH + params.id };
}

export async function storeWorkerMedia(params: { userId: string; category: MediaCategory; contentType: string; buffer: Buffer }) {
  const id = randomUUID();
  const bucket = storageBucket();
  const { buffer, contentType, category } = params;
  if (bucket) {
    await r2Client.send(new PutObjectCommand({
      Bucket: bucket, Key: id, Body: buffer, ContentType: contentType, CacheControl: "private, no-store",
    }));
  } else {
    await mkdir(localStorage(), { recursive: true });
    await writeFile(join(localStorage(), id), buffer, { flag: "wx", mode: 0o600 });
  }

  try {
    return await registerWorkerMediaRecord({
      id,
      userId: params.userId,
      category,
      contentType,
      bytes: buffer.length,
    });
  } catch (error) {
    if (bucket) await r2Client.send(new DeleteObjectCommand({ Bucket: bucket, Key: id })).catch(() => {});
    else await unlink(join(localStorage(), id)).catch(() => {});
    throw error;
  }
}

export async function getWorkerMediaRecord(id: string) {
  const [media] = await db.select().from(workerMedia).where(eq(workerMedia.id, id)).limit(1);
  if (!media) return null;
  const url = WORKER_MEDIA_PATH + id;
  const [worker] = await db.select({
    id: workerCvs.id, agencyId: workerCvs.agencyId, status: workerCvs.status, publishedAt: workerCvs.publishedAt,
  }).from(workerCvs).where(eq(
    media.category === "personal-photos" ? workerCvs.personalPhotoUrl
      : media.category === "standing-photos" ? workerCvs.standingPhotoUrl
      : media.category === "worker-videos" ? workerCvs.videoUrl
      : media.category === "passport-scans" ? workerCvs.passportPhotoUrl
      : workerCvs.generatedCvPdfUrl,
    url,
  )).limit(1);
  return { media, worker };
}

export async function mayAttachWorkerMedia(
  user: SessionUser,
  files: Partial<Record<MediaCategory, string | null>>,
  existing?: Partial<Record<MediaCategory, string | null>>,
) {
  const attachments = Object.entries(files).filter(([category, url]) => url && url !== existing?.[category as MediaCategory]);
  if (!attachments.length) return true;
  const ids = attachments.map(([, url]) => getWorkerMediaId(url));
  if (ids.some((id) => !id) || new Set(ids).size !== ids.length) return false;

  const owned = await db.select({ id: workerMedia.id, category: workerMedia.category }).from(workerMedia)
    .where(and(eq(workerMedia.ownerId, user.id), inArray(workerMedia.id, ids as string[])));
  for (const [category, url] of attachments) {
    const id = getWorkerMediaId(url)!;
    if (!owned.some((record) => record.id === id && record.category === category)) return false;
    const record = await getWorkerMediaRecord(id);
    if (record?.worker) return false;
  }
  return true;
}

export async function readWorkerMedia(id: string, range: string | null) {
  const bucket = storageBucket();
  if (bucket) {
    const object = await r2Client.send(new GetObjectCommand({ Bucket: bucket, Key: id, Range: range ?? undefined }), {
      abortSignal: AbortSignal.timeout(120_000),
    });
    if (!object.Body) throw new Error("Media unavailable");
    return { body: object.Body.transformToWebStream(), contentRange: object.ContentRange };
  }
  const bytes = await readFile(join(localStorage(), id));
  return { body: new Uint8Array(bytes), contentRange: undefined };
}

export async function readWorkerMediaBuffer(id: string, maxBytes: number): Promise<Buffer> {
  const bucket = storageBucket();
  if (bucket) {
    const object = await r2Client.send(new GetObjectCommand({ Bucket: bucket, Key: id }), {
      abortSignal: AbortSignal.timeout(60_000),
    });
    if (!object.Body) throw new Error("Media unavailable");
    const len = Number(object.ContentLength ?? 0);
    if (len > maxBytes) throw new Error("Media exceeds bounded limit");
    const bytes = await object.Body.transformToByteArray();
    if (bytes.byteLength > maxBytes) throw new Error("Media exceeds bounded limit");
    return Buffer.from(bytes);
  }
  const bytes = await readFile(join(localStorage(), id));
  if (bytes.byteLength > maxBytes) throw new Error("Media exceeds bounded limit");
  return bytes;
}
