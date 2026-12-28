import { revalidateTag, updateTag } from "next/cache";
import { sanedCacheTag } from "./client";

/** Drops the kept list of workers. `updateTag` is for server actions only; design v2 books through a route handler. */
export function refreshSanedCvs() {
  try {
    updateTag(sanedCacheTag);
  } catch {
    revalidateTag(sanedCacheTag, { expire: 0 });
  }
}
