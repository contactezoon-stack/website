const publicAssetKey = /^hero-banners\/[a-z0-9_-]+\.(?:jpe?g|png|webp)$/i;

export function getPublicAssetKey(input: string, publicBase: string) {
  const base = URL.parse(publicBase);
  const url = URL.parse(input);
  if (!base || !url || base.protocol !== "https:" || url.origin !== base.origin || url.username || url.password) return null;
  const prefix = base.pathname.replace(/\/$/, "") + "/";
  if (!url.pathname.startsWith(prefix)) return null;
  const key = url.pathname.slice(prefix.length);
  return publicAssetKey.test(key) ? key : null;
}

export function getLocalPublicAsset(input: string) {
  if (!input.startsWith("/") || input.startsWith("//")) return null;
  const candidate = input.replace(/^\/api\/local-media\/hero-banners\//, "/uploads/hero-banners/");
  return /^\/(?:imgs\/|workers\/|uploads\/hero-banners\/)?[a-z\d_./() -]+\.(?:jpe?g|png|webp)$/i.test(candidate)
    && !candidate.split("/").includes("..") && !candidate.includes("//")
    && (!candidate.startsWith("/uploads/") || candidate.startsWith("/uploads/hero-banners/"))
    ? candidate.slice(1) : null;
}
