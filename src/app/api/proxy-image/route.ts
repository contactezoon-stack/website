import { readFile, realpath, stat } from "node:fs/promises";
import { resolve, sep } from "node:path";
import { getCurrentSession } from "@/lib/auth/session";
import { publicDomain, readPublicAsset } from "@/lib/r2";
import { getLocalPublicAsset, getPublicAssetKey } from "@/lib/security/public-asset";
import { readBoundedBody, validateMedia } from "@/lib/security/media-policy";
import { enforceRateLimit } from "@/lib/security/rate-limit";

const MAX_BYTES = 10 * 1024 * 1024;

export async function GET(request: Request) {
  const user = await getCurrentSession();
  if (user?.role !== "admin") return new Response(null, { status: 403 });
  const rate = await enforceRateLimit({ namespace: "image_proxy", identifier: user.id, limit: 30, windowMs: 60_000 });
  if (!rate.allowed) return new Response(null, { status: 429 });
  const target = new URL(request.url).searchParams.get("url");
  if (!target || target.length > 2048) return new Response(null, { status: 400 });
  const local = getLocalPublicAsset(target);
  const remoteKey = getPublicAssetKey(target, publicDomain);
  if (!local && !remoteKey) return new Response(null, { status: 403 });
  try {
    let bytes: Buffer;
    if (local) {
      const root = await realpath(resolve(process.cwd(), "public"));
      const file = await realpath(resolve(root, local));
      if (!file.startsWith(root + sep) || (await stat(file)).size > MAX_BYTES) return new Response(null, { status: 413 });
      bytes = await readFile(file);
    } else {
      const object = await readPublicAsset(remoteKey!);
      if (!object.Body) return new Response(null, { status: 404 });
      bytes = await readBoundedBody(object.Body.transformToWebStream(), MAX_BYTES, String(object.ContentLength || ""), 5_000);
    }

    const media = validateMedia("hero-banners", (local || remoteKey)!, "", bytes);
    if (!media) return new Response(null, { status: 415 });
    return new Response(new Uint8Array(bytes), { headers: {
      "Content-Type": media.contentType, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff",
    } });
  } catch {
    return new Response(null, { status: 404 });
  }
}
