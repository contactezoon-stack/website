// ==========================================
// CLIENT MEDIA UPLOAD HELPER (Robust Uploader)
// دالة الرفع السحابي لملفات السير الذاتية مع تتبع نسبة التقدم
// ==========================================

export interface UploadMediaOptions {
  file: File;
  folder: "personal-photos" | "standing-photos" | "passport-scans" | "worker-videos" | "contract-docs" | "hero-banners" | "brand-fonts";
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
  const maxBytes = isVideo ? 50 * 1024 * 1024 : 10 * 1024 * 1024; // 50MB للفيديو، 10MB للصور

  if (file.size > maxBytes) {
    throw new Error(
      isVideo
        ? "حجم الفيديو يتجاوز 50 ميجابايت. يرجى اختيار مقطع فيديو أقصر أو أقل حجماً."
        : "حجم الملف يتجاوز 10 ميجابايت. يرجى اختيار صورة واضحة ومضغوطة."
    );
  }

  // 2. الرفع المباشر عبر API الخادم مع متابعة نسبة التقدم (Progress %)
  // استخدام نفس النطاق (Same-origin) يمنع تماماً أخطاء الـ CORS وانقطاع الشبكة
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", folder);

    xhr.open("POST", "/api/upload", true);

    if (xhr.upload && onProgress) {
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const percentComplete = Math.round((event.loaded / event.total) * 100);
          onProgress(percentComplete);
        }
      };
    }

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText || "{}");
        if (xhr.status >= 200 && xhr.status < 300 && data.success) {
          if (onProgress) onProgress(100);
          resolve({
            publicUrl: data.publicUrl,
            key: data.key,
          });
        } else {
          reject(new Error(data.error || `فشل الرفع السحابي (كود: ${xhr.status})`));
        }
      } catch (e) {
        reject(new Error("استجابة غير صحيحة من خادم الرفع"));
      }
    };

    xhr.onerror = () => {
      reject(new Error("حدث خطأ أثناء نقل الملف إلى الخادم. يرجى إعادة المحاولة."));
    };

    xhr.send(formData);
  });
}
