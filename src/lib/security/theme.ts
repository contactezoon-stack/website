export function safeBrandColor(value?: string | null) {
  return value && /^#[0-9a-f]{6}$/i.test(value) ? value : "";
}

export function safeBrandFont(value?: string | null, publicDomain = "") {
  if (!value || !/^[a-z0-9:/._-]+$/i.test(value)) return "";
  const pathPattern = /^\/(?:api\/local-media\/|uploads\/)?brand-fonts\/[a-z0-9_-]+\.(?:woff2?|ttf|otf)$/i;
  if (value.startsWith("/") && !value.startsWith("//")) return pathPattern.test(value) ? value : "";
  const url = URL.parse(value);
  const base = URL.parse(publicDomain);
  if (!url || !base || url.protocol !== "https:" || url.origin !== base.origin) return "";
  const prefix = base.pathname.replace(/\/$/, "");
  if (!url.pathname.startsWith(prefix + "/")) return "";
  return pathPattern.test(url.pathname.slice(prefix.length)) ? url.toString() : "";
}
