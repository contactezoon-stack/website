import { NextResponse } from "next/server";
import { uploadBufferToR2 } from "@/lib/r2";
import { randomUUID } from "crypto";
import fs from "fs/promises";
import path from "path";

const ALLOWED_FOLDERS = new Set([
  "personal-photos",
  "standing-photos",
  "passport-scans",
  "worker-videos",
  "contract-docs",
  "hero-banners",
  "brand-fonts",
]);

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const folder = (formData.get("folder") as string) || "general";

    if (!file) {
      return NextResponse.json({ error: "الملف مطلوب" }, { status: 400 });
    }

    const safeFolder = ALLOWED_FOLDERS.has(folder) ? folder : "general";
    const extension = file.name.split(".").pop()?.toLowerCase() || "bin";
    const uniqueKey = `${safeFolder}/${Date.now()}-${randomUUID()}.${extension}`;

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    try {
      // 1. Try uploading directly to Cloudflare R2 from server (NO browser CORS restrictions!)
      const r2Result = await uploadBufferToR2({
        key: uniqueKey,
        buffer,
        contentType: file.type || "application/octet-stream",
      });

      return NextResponse.json({
        success: true,
        publicUrl: r2Result.publicUrl,
        key: r2Result.key,
        storage: "r2",
      });
    } catch (r2Error: any) {
      console.error("Cloudflare R2 upload failed:", r2Error?.message || r2Error);

      const isServerless = Boolean(
        process.env.VERCEL ||
        process.env.AWS_LAMBDA_FUNCTION_NAME ||
        process.env.NETLIFY ||
        process.cwd().startsWith("/var/task")
      );

      // On serverless hosts (like Vercel / AWS Lambda), the filesystem is read-only (/var/task)
      // and cannot write to public/uploads. Media must be stored on Cloudflare R2.
      if (isServerless) {
        return NextResponse.json(
          {
            error:
              "فشل الرفع السحابي لـ Cloudflare R2: يرجى التأكد من إضافة متغيرات R2 (CLOUDFLARE_R2_ACCOUNT_ID, ACCESS_KEY, SECRET_KEY) في لوحة تحكم استضافة Vercel (Environment Variables).",
            details: r2Error?.message,
          },
          { status: 500 }
        );
      }

      // 2. Resilient local storage fallback (Only for local development)
      try {
        const localUploadDir = path.join(process.cwd(), "public", "uploads", safeFolder);
        await fs.mkdir(localUploadDir, { recursive: true });

        const fileName = `${Date.now()}-${randomUUID()}.${extension}`;
        const filePath = path.join(localUploadDir, fileName);
        await fs.writeFile(filePath, buffer);

        const localPublicUrl = `/uploads/${safeFolder}/${fileName}`;

        return NextResponse.json({
          success: true,
          publicUrl: localPublicUrl,
          key: `${safeFolder}/${fileName}`,
          storage: "local",
        });
      } catch (localError: any) {
        console.error("Local fallback storage error:", localError);
        return NextResponse.json(
          { error: `فشل الحفظ المحلي: ${localError?.message}` },
          { status: 500 }
        );
      }
    }
  } catch (error: any) {
    console.error("Upload API route error:", error);
    return NextResponse.json(
      { error: error?.message || "فشل رفع الملف" },
      { status: 500 }
    );
  }
}
