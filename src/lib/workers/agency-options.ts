import { db } from "@/db";
import { agencies } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { getCurrentSession } from "@/lib/auth/session";
import { hasModuleCapability } from "@/lib/auth/roles";

export async function getWorkerAgencyOptions() {
  const user = await getCurrentSession();
  if (!hasModuleCapability(user, "workers_add", "canView")
    || !user || (user.role === "external_agency" && !user.agencyId)) return [];

  const agencyId = user.role === "external_agency" ? user.agencyId : null;
  return db.select({
    id: agencies.id,
    countryCode: agencies.countryCode,
    nameAr: agencies.nameAr,
    nameEn: agencies.nameEn,
    country: agencies.country,
  }).from(agencies).where(and(eq(agencies.isBlocked, false), agencyId ? eq(agencies.id, agencyId) : undefined));
}
