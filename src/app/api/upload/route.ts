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
    } catch (r2Error) {
      console.warn("R2 upload error, saving to local public storage fallback:", r2Error);

      // 2. Resilient local storage fallback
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
    }
  } catch (error: any) {
    console.error("Upload API route error:", error);
    return NextResponse.json(
      { error: error?.message || "فشل رفع الملف" },
      { status: 500 }
    );
  }
}
