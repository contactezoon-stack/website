import { unstable_cache } from "next/cache";

/**
 * Wraps read-only database queries with Next.js `unstable_cache` when running
 * inside Next.js server runtime, falling back cleanly to direct execution when
 * invoked outside Next (e.g. unit/integration tests under `node --test`).
 */
export async function runPublicCachedQuery<T>(
  keyParts: string[],
  tags: string[],
  revalidateSeconds: number,
  fetcher: () => Promise<T>
): Promise<T> {
  if (!process.env.NEXT_RUNTIME) {
    return fetcher();
  }
  try {
    const cachedFn = unstable_cache(fetcher, keyParts, {
      tags,
      revalidate: revalidateSeconds,
    });
    return await cachedFn();
  } catch {
    return fetcher();
  }
}
