import { canReadWorkerPrivateData, hasModuleCapability, type SessionUser } from "../auth/roles";
import { isPublicWorker } from "../workers/visibility";
import type { MediaCategory } from "./media-policy";

export const WORKER_MEDIA_PATH = "/api/worker-media/";
export const MEDIA_ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function getWorkerMediaId(url?: string | null) {
  if (!url?.startsWith(WORKER_MEDIA_PATH)) return null;
  const id = url.slice(WORKER_MEDIA_PATH.length);
  return MEDIA_ID_PATTERN.test(id) ? id : null;
}

export function isWorkerPortraitCategory(category: string) {
  return category === "personal-photos" || category === "standing-photos" || category === "worker-videos";
}

export function canUploadMedia(user: SessionUser | null, category: MediaCategory) {
  return category === "hero-banners" || category === "brand-fonts"
    ? user?.role === "admin"
    : hasModuleCapability(user, "workers_add", "canCreate");
}

type MediaWorker = { agencyId: string | null; status: string; publishedAt: Date | string | null };

export function canReadWorkerMedia(
  user: SessionUser | null,
  media: { category: string; ownerId: string | null },
  attached: MediaWorker | undefined,
) {
  if (attached) {
    return (isWorkerPortraitCategory(media.category) && isPublicWorker(attached.status, attached.publishedAt))
      || canReadWorkerPrivateData(user, attached.agencyId);
  }
  return Boolean(user && user.id === media.ownerId && hasModuleCapability(user, "workers_add", "canCreate"));
}

export function safeWorkerPublicMediaUrl(url?: string | null) {
  if (getWorkerMediaId(url)) return url!;
  if (!url) return "";
  const parsed = URL.parse(url, "https://local.invalid");
  if (!parsed || !["http:", "https:"].includes(parsed.protocol) || parsed.username || parsed.password) return "";
  let pathname: string;
  try { pathname = decodeURIComponent(parsed.pathname); } catch { return ""; }
  if (/\\|(?:^|\/)(?:passport-scans|contract-docs|private)(?:\/|$)/i.test(pathname)) return "";
  if (parsed.hostname === "local.invalid" && !/^\/(?:workers|imgs|uploads|api\/local-media)\//.test(pathname)) return "";
  return url;
}

export function isLegacySensitiveMediaPath(pathname: string) {
  try {
    const path = decodeURIComponent(pathname).replaceAll("\\", "/");
    return /^\/(?:uploads|media|api\/local-media)\/(?:passport-scans|contract-docs)(?:\/|$)/i.test(path);
  } catch {
    return true;
  }
}
