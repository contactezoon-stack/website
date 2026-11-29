import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const accountId = process.env.CLOUDFLARE_R2_ACCOUNT_ID?.trim();
const accessKeyId = process.env.CLOUDFLARE_R2_ACCESS_KEY_ID;
const secretAccessKey = process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY;
export const bucketName = process.env.CLOUDFLARE_R2_BUCKET_NAME || "kafaa";
export const publicDomain = process.env.CLOUDFLARE_R2_PUBLIC_DOMAIN || "";

export function hasValidR2Credentials(): boolean {
  return Boolean(
    accountId &&
      /^[a-f0-9]{32}$/i.test(accountId) &&
      accessKeyId?.trim() &&
      secretAccessKey?.trim(),
  );
}

export function isPublicR2Configured(): boolean {
  return hasValidR2Credentials() && Boolean(bucketName?.trim()) && Boolean(publicDomain?.trim());
}

export const r2Client = new S3Client({
  region: "auto",
  endpoint: accountId && /^[a-f0-9]{32}$/i.test(accountId)
    ? "https://" + accountId + ".r2.cloudflarestorage.com"
    : "https://127.0.0.1:1",
  credentials: { accessKeyId: accessKeyId || "", secretAccessKey: secretAccessKey || "" },
  maxAttempts: 2,
  requestChecksumCalculation: "WHEN_REQUIRED",
  responseChecksumValidation: "WHEN_REQUIRED",
});

export async function uploadBufferToR2(params: { key: string; buffer: Buffer; contentType: string }) {
  if (!accountId || !accessKeyId || !secretAccessKey || !publicDomain) throw new Error("Public storage is unavailable");
  await r2Client.send(new PutObjectCommand({
    Bucket: bucketName, Key: params.key, Body: params.buffer, ContentType: params.contentType,
  }), { abortSignal: AbortSignal.timeout(12_000) });
  return { publicUrl: publicDomain.replace(/\/$/, "") + "/" + params.key, key: params.key };
}

export async function createPresignedPutUrl(params: {
  bucket: string;
  key: string;
  contentType: string;
  contentLength: number;
  cacheControl?: string;
  expiresInSeconds?: number;
}): Promise<string> {
  if (!hasValidR2Credentials()) {
    throw new Error("Cloudflare R2 credentials are unavailable");
  }
  const command = new PutObjectCommand({
    Bucket: params.bucket,
    Key: params.key,
    ContentType: params.contentType,
    ContentLength: params.contentLength,
    ...(params.cacheControl ? { CacheControl: params.cacheControl } : {}),
  });
  return getSignedUrl(r2Client, command, {
    expiresIn: Math.min(Math.max(params.expiresInSeconds ?? 120, 30), 300),
  });
}

async function readR2Range(bucket: string, key: string, range: string): Promise<Buffer> {
  const res = await r2Client.send(
    new GetObjectCommand({ Bucket: bucket, Key: key, Range: range }),
    { abortSignal: AbortSignal.timeout(8_000) },
  );
  if (!res.Body) return Buffer.alloc(0);
  return Buffer.from(await res.Body.transformToByteArray());
}

export async function inspectR2ObjectSignature(bucket: string, key: string, contentType: string) {
  const headMeta = await r2Client.send(
    new HeadObjectCommand({ Bucket: bucket, Key: key }),
    { abortSignal: AbortSignal.timeout(8_000) },
  );
  const actualSize = Number(headMeta.ContentLength ?? 0);
  if (!Number.isFinite(actualSize) || actualSize <= 0) {
    return { actualSize: 0, head: Buffer.alloc(0), tail: null as Buffer | null };
  }

  const headEnd = Math.min(63, actualSize - 1);
  const head = await readR2Range(bucket, key, `bytes=0-${headEnd}`);
  let tail: Buffer | null = null;
  if (contentType === "image/jpeg" && actualSize >= 2) {
    tail = await readR2Range(bucket, key, `bytes=${actualSize - 2}-${actualSize - 1}`);
  }
  return { actualSize, head, tail };
}

export async function deleteR2Object(bucket: string, key: string) {
  await r2Client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }), {
    abortSignal: AbortSignal.timeout(8_000),
  }).catch(() => {});
}

export async function readPublicAsset(key: string) {
  return r2Client.send(new GetObjectCommand({ Bucket: bucketName, Key: key }), {
    abortSignal: AbortSignal.timeout(5_000),
  });
}
