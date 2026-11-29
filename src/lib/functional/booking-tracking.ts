import { and, eq, sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { bookingRequests, recruitmentContracts } from "@/db/schema";
import type { BookingTrackingResult } from "@/types/track";

export async function findBookingTrackingStatus(
  db: Pick<PgDatabase<PgQueryResultHKT>, "select">,
  trackingCode: string,
): Promise<BookingTrackingResult | null> {
  const [row] = await db
    .select({
      status: bookingRequests.status,
      hasContract: sql<boolean>`${recruitmentContracts.id} IS NOT NULL`,
      isArchived: recruitmentContracts.isArchived,
      archiveReason: recruitmentContracts.archiveReason,
    })
    .from(bookingRequests)
    .leftJoin(recruitmentContracts, and(
      eq(recruitmentContracts.bookingRequestId, bookingRequests.id),
      eq(recruitmentContracts.clientId, bookingRequests.clientId),
    ))
    .where(eq(bookingRequests.trackingCode, trackingCode))
    .limit(1);

  if (!row) return null;

  if (row.status === "cancelled" || (row.isArchived && row.archiveReason?.toLowerCase().includes("cancel"))) {
    return { trackingCode, status: "cancelled" };
  }
  if (row.hasContract) return { trackingCode, status: "converted" };
  if (row.status === "converted_to_contract") return { trackingCode, status: "contract_unavailable" };
  return { trackingCode, status: "pending" };
}
