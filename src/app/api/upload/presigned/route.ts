import { NextResponse } from "next/server";
import { generatePresignedUploadUrl } from "@/lib/r2";
import { randomUUID } from "crypto";

const ALLOWED_MIME_TYPES = new Set([
  // صور شخصية، صور وقوف، صور جوازات
  "image/jpeg",
  "image/png",
  "image/webp",
  // فيديوهات العاملة
  "video/mp4",
  "video/webm",
  "video/quicktime",
  // وثائق رسمية PDF
  "application/pdf",
]);

const ALLOWED_FOLDERS = new Set([
  "personal-photos",
  "standing-photos",
  "passport-scans",
  "worker-videos",
  "contract-docs",
]);

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { filename, contentType, folder = "general" } = body;

    if (!filename || !contentType) {
      return NextResponse.json(
        { error: "اسم الملف ونوعه مطلوبان" },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME_TYPES.has(contentType)) {
      return NextResponse.json(
        { error: "نوع الملف غير مدعوم. الصيغ المسموحة: JPG, PNG, WEBP, MP4, PDF" },
        { status: 400 }
      );
    }

    const safeFolder = ALLOWED_FOLDERS.has(folder) ? folder : "general";
    const extension = filename.split(".").pop()?.toLowerCase() || "bin";
    const uniqueKey = `${safeFolder}/${Date.now()}-${randomUUID()}.${extension}`;

    const { uploadUrl, publicUrl, key } = await generatePresignedUploadUrl({
      key: uniqueKey,
      contentType,
      expiresInSeconds: 900, // 15 دقيقة
    });

    return NextResponse.json({
      success: true,
      uploadUrl,
      publicUrl,
      key,
    });
  } catch (error) {
    console.error("Presigned URL generation error:", error);
    return NextResponse.json(
      { error: "فشل توليد رابط الرفع السحابي" },
      { status: 500 }
    );
  }
}
