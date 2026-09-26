// ==========================================
// CLIENT MEDIA UPLOAD HELPER (Direct R2 Uploader)
// دالة الرفع المباشر لـ Cloudflare R2 من المتصفح
// ==========================================

export interface UploadMediaOptions {
  file: File;
  folder: "personal-photos" | "standing-photos" | "passport-scans" | "worker-videos" | "contract-docs";
  onProgress?: (percentage: number) => void;
}

export interface UploadMediaResult {
  publicUrl: string;
  key: string;
}

export async function uploadMediaDirect({
  file,
  folder,
  onProgress,
}: UploadMediaOptions): Promise<UploadMediaResult> {
  // 1. التحقق من الحجم قبل الرفع (Client Validation)
  const isVideo = file.type.startsWith("video/");
  const maxBytes = isVideo ? 50 * 1024 * 1024 : 5 * 1024 * 1024; // 50MB للفيديو، 5MB للصور

  if (file.size > maxBytes) {
    throw new Error(
      isVideo
        ? "حجم الفيديو يتجاوز 50 ميجابايت. يرجى اختيار مقطع فيديو أقصر أو أقل حجماً."
        : "حجم الصورة يتجاوز 5 ميجابايت. يرجى اختيار صورة واضحة ومضغوطة."
    );
  }

  // 2. طلب رابط موقع مسبقاً من الخادم
  const res = await fetch("/api/upload/presigned", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      filename: file.name,
      contentType: file.type,
      folder,
    }),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || "فشل الحصول على تصريح الرفع السحابي");
  }

  const { uploadUrl, publicUrl, key } = await res.json();

  // 3. الرفع المباشر عبر XMLHttpRequest لمتابعة نسبة التقدم (Progress %)
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", uploadUrl, true);
    xhr.setRequestHeader("Content-Type", file.type);

    if (xhr.upload && onProgress) {
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const percentComplete = Math.round((event.loaded / event.total) * 100);
          onProgress(percentComplete);
        }
      };
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        if (onProgress) onProgress(100);
        resolve({ publicUrl, key });
      } else {
        reject(new Error(`فشل الرفع السحابي (كود الاستجابة: ${xhr.status})`));
      }
    };

    xhr.onerror = () => {
      reject(new Error("حدث انقطاع في الشبكة أثناء رفع الملف السحابي"));
    };

    xhr.send(file);
  });
}
