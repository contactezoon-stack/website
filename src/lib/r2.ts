import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const accountId = process.env.CLOUDFLARE_R2_ACCOUNT_ID || "";
const accessKeyId = process.env.CLOUDFLARE_R2_ACCESS_KEY_ID || "";
const secretAccessKey = process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY || "";
export const bucketName = process.env.CLOUDFLARE_R2_BUCKET_NAME || "kafaa-media";
export const publicDomain = process.env.CLOUDFLARE_R2_PUBLIC_DOMAIN || "";

// تهيئة عميل Cloudflare R2 المتوافق مع معايير S3
export const r2Client = new S3Client({
  region: "auto",
  endpoint: accountId ? `https://${accountId}.r2.cloudflarestorage.com` : undefined,
  credentials: {
    accessKeyId,
    secretAccessKey,
  },
});

/**
 * توليد رابط رفع موقع مسبقاً (Presigned Upload URL)
 * يسمح للمتصفح بالرفع المباشر لـ Cloudflare R2 بدون أي ضغط على سيرفر Next.js
 */
export async function generatePresignedUploadUrl(params: {
  key: string;
  contentType: string;
  expiresInSeconds?: number;
}) {
  const command = new PutObjectCommand({
    Bucket: bucketName,
    Key: params.key,
    ContentType: params.contentType,
  });

  const uploadUrl = await getSignedUrl(r2Client, command, {
    expiresIn: params.expiresInSeconds || 900, // صلاحية الرابط 15 دقيقة
  });

  const publicUrl = publicDomain
    ? `${publicDomain.replace(/\/$/, "")}/${params.key}`
    : `/media/${params.key}`;

  return { uploadUrl, publicUrl, key: params.key };
}

/**
 * توليد رابط قراءة مؤقت لجوازات السفر والوثائق الحساسة (Private Documents)
 * يحمي خصوصية الجوازات وفق معايير SDAIA ووزارة الموارد البشرية
 */
export async function generatePresignedDownloadUrl(params: {
  key: string;
  expiresInSeconds?: number;
}) {
  const command = new GetObjectCommand({
    Bucket: bucketName,
    Key: params.key,
  });

  return await getSignedUrl(r2Client, command, {
    expiresIn: params.expiresInSeconds || 600, // صلاحية 10 دقائق فقط
  });
}
