import { NextResponse } from "next/server";
import { uploadBufferToR2 } from "@/lib/r2";
import { randomUUID } from "crypto";
import fs from "fs/promises";
import path from "path";
import { 
  parseMusanedText, 
  extractTextFromPdfBuffer,
  extractImagesFromPdfBuffer,
  ParsedMusanedCv
} from "@/lib/parsers/musaned";

export async function POST(req: Request) {
  try {
    const contentType = req.headers.get("content-type") || "";

    // 1. Handling application/json (Pasted text or already uploaded URL)
    if (contentType.includes("application/json")) {
      const body = await req.json();
      const rawText = body.text || "";
      const pdfUrl = body.pdfUrl || "";

      if (!rawText.trim()) {
        return NextResponse.json(
          { success: false, error: "النص المطلوب تحليله فارغ" },
          { status: 400 }
        );
      }

      const parsedData = parseMusanedText(rawText);
      if (pdfUrl) {
        parsedData.uploadedCvPdfUrl = pdfUrl;
      }

      return NextResponse.json({
        success: true,
        data: parsedData,
        message: "تم استخراج بيانات سيرة مساند بنجاح من النص",
      });
    }

    // 2. Handling multipart/form-data (File upload: PDF or image)
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const manualText = (formData.get("text") as string) || "";

    if (!file && !manualText) {
      return NextResponse.json(
        { success: false, error: "يرجى اختيار ملف سيرة ذاتية أو لصق نص السيرة" },
        { status: 400 }
      );
    }

    let uploadedCvPdfUrl = "";
    let extractedPersonalPhotoUrl = "";
    let extractedPassportPhotoUrl = "";
    let extractedText = manualText;

    if (file) {
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const extension = file.name.split(".").pop()?.toLowerCase() || "pdf";
      const isPdf = file.type === "application/pdf" || extension === "pdf";

      console.log("=== PARSE-MUSANED RECEIVED ===");
      console.log("File Name:", file.name);
      console.log("File Type:", file.type);
      console.log("File Size:", file.size, "bytes");
      console.log("Client Text Length:", manualText.length);

      // Save debug copy to inspect format
      try {
        await fs.writeFile(path.join(process.cwd(), `debug-last-uploaded.${extension}`), buffer);
      } catch (e) {
        console.warn("Could not save debug file:", e);
      }

      // If PDF, always extract high-precision text streams and CMaps from buffer
      if (isPdf) {
        const streamText = extractTextFromPdfBuffer(buffer);
        if (streamText && streamText.trim().length > 20) {
          extractedText = streamText;
        }

        // Extract portrait photo and passport scan images embedded in Musaned PDF
        const { personalPhotoBuffer, passportPhotoBuffer } = extractImagesFromPdfBuffer(buffer);

        // Upload personal portrait photo if extracted
        if (personalPhotoBuffer) {
          const photoKey = `contract-docs/musaned-photo-${Date.now()}-${randomUUID()}.jpg`;
          try {
            const photoRes = await uploadBufferToR2({
              key: photoKey,
              buffer: personalPhotoBuffer,
              contentType: "image/jpeg",
            });
            extractedPersonalPhotoUrl = photoRes.publicUrl;
          } catch {
            try {
              const localDir = path.join(process.cwd(), "public", "uploads", "contract-docs");
              await fs.mkdir(localDir, { recursive: true });
              const fileName = `musaned-photo-${Date.now()}-${randomUUID()}.jpg`;
              await fs.writeFile(path.join(localDir, fileName), personalPhotoBuffer);
              extractedPersonalPhotoUrl = `/uploads/contract-docs/${fileName}`;
            } catch (err) {}
          }
        }

        // Upload passport scan image if extracted
        if (passportPhotoBuffer) {
          const passportKey = `contract-docs/musaned-passport-${Date.now()}-${randomUUID()}.jpg`;
          try {
            const passRes = await uploadBufferToR2({
              key: passportKey,
              buffer: passportPhotoBuffer,
              contentType: "image/jpeg",
            });
            extractedPassportPhotoUrl = passRes.publicUrl;
          } catch {
            try {
              const localDir = path.join(process.cwd(), "public", "uploads", "contract-docs");
              await fs.mkdir(localDir, { recursive: true });
              const fileName = `musaned-passport-${Date.now()}-${randomUUID()}.jpg`;
              await fs.writeFile(path.join(localDir, fileName), passportPhotoBuffer);
              extractedPassportPhotoUrl = `/uploads/contract-docs/${fileName}`;
            } catch (err) {}
          }
        }
      }

      // Upload file to Cloudflare R2 / storage
      const uniqueKey = `contract-docs/musaned-cv-${Date.now()}-${randomUUID()}.${extension}`;
      try {
        const r2Result = await uploadBufferToR2({
          key: uniqueKey,
          buffer,
          contentType: file.type || (isPdf ? "application/pdf" : "image/jpeg"),
        });
        uploadedCvPdfUrl = r2Result.publicUrl;
      } catch (uploadErr: any) {
        console.warn("Cloudflare R2 upload for Musaned CV failed, trying local fallback:", uploadErr?.message);
        try {
          const localDir = path.join(process.cwd(), "public", "uploads", "contract-docs");
          await fs.mkdir(localDir, { recursive: true });
          const fileName = `musaned-cv-${Date.now()}-${randomUUID()}.${extension}`;
          await fs.writeFile(path.join(localDir, fileName), buffer);
          uploadedCvPdfUrl = `/uploads/contract-docs/${fileName}`;
        } catch (localErr) {
          console.warn("Local storage fallback failed:", localErr);
        }
      }
    }

    // Parse extracted or manual text
    const parsedData: ParsedMusanedCv = parseMusanedText(extractedText);
    if (uploadedCvPdfUrl) {
      parsedData.uploadedCvPdfUrl = uploadedCvPdfUrl;
    }
    if (extractedPersonalPhotoUrl) {
      parsedData.personalPhotoUrl = extractedPersonalPhotoUrl;
    }
    if (extractedPassportPhotoUrl) {
      parsedData.passportPhotoUrl = extractedPassportPhotoUrl;
    }

    const hasMeaningfulData = Boolean(
      parsedData.fullNameAr ||
      parsedData.fullNameEn ||
      parsedData.passportNumber ||
      parsedData.workerNationalId
    );

    if (!hasMeaningfulData) {
      return NextResponse.json(
        {
          success: false,
          error: "تعذر استخراج حقول السيرة تلقائياً من هذا الملف (قد يكون صورة ممسوحة ضوئياً بدون نصوص مضمنة). يرجى نسخ نص السيرة ولصقه في تبويب 'لصق نص مساند المنسوخ' لتعبئة الـ 20 حقلاً فورياً.",
          fileUrl: uploadedCvPdfUrl,
          requiresManualPaste: true,
        },
        { status: 422 }
      );
    }

    return NextResponse.json({
      success: true,
      data: parsedData,
      rawExtractedLength: extractedText.length,
      fileUrl: uploadedCvPdfUrl,
      message: "تم استخراج بيانات سيرة مساند بنجاح",
    });
  } catch (error: any) {
    console.error("Error in /api/workers/parse-musaned:", error);
    return NextResponse.json(
      { success: false, error: error.message || "حدث خطأ أثناء معالجة سيرة مساند" },
      { status: 500 }
    );
  }
}

