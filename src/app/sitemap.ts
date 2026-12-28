import type { MetadataRoute } from "next";
import { db } from "@/db";
import { workerCvs } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getSiteUrl } from "@/lib/seo/schema";
import { sanedCvs, sanedLinked } from "@/lib/saned/client";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: new Date(), changeFrequency: "daily", priority: 1.0 },
    ...(sanedLinked() ? [{ url: `${baseUrl}/rental`, lastModified: new Date(), changeFrequency: "daily" as const, priority: 0.8 }] : []),
    { url: `${baseUrl}/workers`, lastModified: new Date(), changeFrequency: "hourly", priority: 0.95 },
    { url: `${baseUrl}/packages`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/offer`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/procedures`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.85 },
    { url: `${baseUrl}/requirements`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/track`, lastModified: new Date(), changeFrequency: "always", priority: 0.8 },
    { url: `${baseUrl}/about`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.75 },
    { url: `${baseUrl}/contact`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.75 },
  ];

  if (sanedLinked()) {
    const free = (await sanedCvs()).filter((cv) => cv.status === "available");
    return [
      ...staticRoutes,
      ...free.map((cv) => ({ url: `${baseUrl}/workers/${cv.code}`, lastModified: new Date(cv.added_at), changeFrequency: "daily" as const, priority: 0.85 })),
    ];
  }

  try {
    const publishedWorkers = await db
      .select({
        id: workerCvs.id,
        updatedAt: workerCvs.updatedAt,
      })
      .from(workerCvs)
      .where(eq(workerCvs.status, "published"))
      .orderBy(desc(workerCvs.updatedAt));

    const workerRoutes: MetadataRoute.Sitemap = publishedWorkers.map((w) => ({
      url: `${baseUrl}/workers/${encodeURIComponent(w.id)}`,
      lastModified: w.updatedAt ? new Date(w.updatedAt) : new Date(),
      changeFrequency: "daily",
      priority: 0.85,
    }));

    return [...staticRoutes, ...workerRoutes];
  } catch (error) {
    console.error("Failed to fetch published workers for sitemap:", error);
    return staticRoutes;
  }
}
