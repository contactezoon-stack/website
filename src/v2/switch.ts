/**
 * Chooses between the classic public design and design v2. Both stay in the codebase.
 *
 * - SITE_DESIGN=v2 makes the new design the default. Remove it to go back to the classic one.
 * - ?design=new or ?design=old previews either one in a single browser for a week.
 * - Language does not matter here: v2 serves Arabic and English (src/v2/en.ts).
 */
export type Design = "new" | "old";

export const DESIGN_COOKIE = "kafaa_design";

const PATHS = new Set([
  "/", "/packages", "/workers", "/rental", "/procedures", "/track", "/about", "/contact", "/offer", "/privacy", "/terms",
]);

export function requestedDesign(value?: string | null): Design | null {
  return value === "new" || value === "old" ? value : null;
}

export function usesDesignV2({ preview, configured }: {
  preview: Design | null;
  configured?: string;
}) {
  return preview ? preview === "new" : configured === "v2";
}

/** Internal route for a public address, or null when only the classic design has that page. */
export function designPath(pathname: string): string | null {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (path === "/requirements") return "/v2/procedures";
  if (PATHS.has(path)) return path === "/" ? "/v2" : `/v2${path}`;
  return /^\/workers\/[^/]+$/.test(path) ? `/v2${path}` : null;
}
