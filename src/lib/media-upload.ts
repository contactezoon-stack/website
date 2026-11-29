// ==========================================
// CLIENT MEDIA UPLOAD HELPER (Hybrid Proxy + Presigned Direct R2)
// يدعم الرفع المباشر عبر روابط Cloudflare R2 الموقعة للملفات الكبيرة
// ==========================================

import {
  DIRECT_UPLOAD_PROXY_THRESHOLD_BYTES,
  getMediaPolicy,
  type MediaCategory,
} from "@/lib/security/media-policy";

export interface UploadMediaOptions {
  file: File;
  folder: MediaCategory;
  onProgress?: (percentage: number) => void;
}

export interface UploadMediaResult {
  publicUrl: string;
  key: string;
}

interface SignUploadResponse {
  success?: boolean;
  directUploadAvailable?: boolean;
  uploadUrl?: string;
  method?: string;
  headers?: Record<string, string>;
  ticket?: string;
  error?: string;
}

async function uploadViaProxyRoute(
  file: File,
  folder: MediaCategory,
  onProgress?: (percentage: number) => void,
): Promise<UploadMediaResult> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", folder);

    xhr.open("POST", "/api/upload", true);

    if (xhr.upload && onProgress) {
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          onProgress(Math.round((event.loaded / event.total) * 100));
        }
      };
    }

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText || "{}") as {
          success?: boolean;
          publicUrl?: string;
          key?: string;
          error?: string;
        };
        if (xhr.status >= 200 && xhr.status < 300 && data.success && data.publicUrl && data.key) {
          onProgress?.(100);
          resolve({ publicUrl: data.publicUrl, key: data.key });
        } else {
          reject(new Error(data.error || `فشل الرفع السحابي (كود: ${xhr.status})`));
        }
      } catch {
        reject(new Error("استجابة غير صحيحة من خادم الرفع"));
      }
    };

    xhr.onerror = () => {
      reject(new Error("حدث خطأ أثناء نقل الملف إلى الخادم. يرجى إعادة المحاولة."));
    };

    xhr.send(formData);
  });
}

async function putFileToPresignedUrl(
  uploadUrl: string,
  headers: Record<string, string>,
  file: File,
  onProgress?: (percentage: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", uploadUrl, true);
    for (const [k, v] of Object.entries(headers)) {
      xhr.setRequestHeader(k, v);
    }

    if (xhr.upload && onProgress) {
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          onProgress(Math.min(95, Math.round((event.loaded / event.total) * 95)));
        }
      };
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve();
      } else {
        reject(new Error(`فشل الرفع المباشر إلى التخزين السحابي (كود: ${xhr.status})`));
      }
    };

    xhr.onerror = () => {
      reject(new Error("تعذر الاتصال المباشر بخدمة التخزين السحابي. تحقق من إعدادات CORS أو الاتصال."));
    };

    xhr.send(file);
  });
}

async function uploadViaSignedDirectR2(
  file: File,
  folder: MediaCategory,
  onProgress?: (percentage: number) => void,
): Promise<UploadMediaResult> {
  const signRes = await fetch("/api/upload/sign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      folder,
      filename: file.name,
      contentType: file.type,
      sizeBytes: file.size,
    }),
  });

  const signJson = (await signRes.json().catch(() => ({}))) as SignUploadResponse;
  if (!signRes.ok || !signJson.success || !signJson.uploadUrl || !signJson.ticket) {
    throw new Error(signJson.error || "تعذر تجهيز رابط الرفع المباشر");
  }

  onProgress?.(5);
  await putFileToPresignedUrl(signJson.uploadUrl, signJson.headers || {}, file, onProgress);

  const completeRes = await fetch("/api/upload/complete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ticket: signJson.ticket }),
  });

  const completeJson = (await completeRes.json().catch(() => ({}))) as {
    success?: boolean;
    publicUrl?: string;
    key?: string;
    error?: string;
  };
  if (!completeRes.ok || !completeJson.success || !completeJson.publicUrl || !completeJson.key) {
    throw new Error(completeJson.error || "فشل التحقق من الملف المرفوع");
  }

  onProgress?.(100);
  return {
    publicUrl: completeJson.publicUrl,
    key: completeJson.key,
  };
}

export async function uploadMediaDirect({
  file,
  folder,
  onProgress,
}: UploadMediaOptions): Promise<UploadMediaResult> {
  const policy = getMediaPolicy(folder);
  const maxBytes = policy?.maxBytes ?? 10 * 1024 * 1024;
  const maxMb = Math.round(maxBytes / (1024 * 1024));

  if (file.size <= 0) {
    throw new Error("الملف المختار فارغ أو غير صالح.");
  }

  if (file.size > maxBytes) {
    throw new Error(`حجم الملف يتجاوز الحد المسموح (${maxMb} ميجابايت).`);
  }

  // Files above Vercel's ~4.5MB serverless payload cap use signed direct-to-R2 PUT + server verification.
  if (file.size > DIRECT_UPLOAD_PROXY_THRESHOLD_BYTES) {
    return uploadViaSignedDirectR2(file, folder, onProgress);
  }

  return uploadViaProxyRoute(file, folder, onProgress);
}
