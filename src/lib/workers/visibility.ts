export function isPublicWorker(status: string, publishedAt: Date | string | null = null) {
  return status === "published"
    || (Boolean(publishedAt) && (status === "reserved" || status === "contracted"));
}

export const BOOKABLE_WORKER_STATUS = "published";
