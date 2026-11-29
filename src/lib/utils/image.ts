/**
 * Determines whether Next.js built-in image optimization should be bypassed
 * for a given image source:
 * - Authenticated or proxy API routes (`/api/...`) cannot forward user cookies via `/_next/image`
 * - Inline `data:` / `blob:` URIs and `.svg` vector graphics should render directly
 */
export function isUnoptimizedImageSrc(src?: string | null): boolean {
  if (!src) return true;
  const trimmed = src.trim();
  if (!trimmed) return true;
  if (
    trimmed.startsWith("/api/") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:")
  ) {
    return true;
  }
  const cleanPath = trimmed.split("?")[0]?.toLowerCase() || "";
  return cleanPath.endsWith(".svg");
}
