import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { releaseExpiredReservationsQuery } from "@/lib/functional/booking-queries";
import { cleanupExpiredSecurityRecordsQuery } from "@/lib/functional/security-maintenance";
import { validateCronAuthorization } from "@/lib/security/cron-auth";

export const dynamic = "force-dynamic";

async function handleExpireBookingsCron(request: Request): Promise<Response> {
  if (!validateCronAuthorization(request.headers.get("authorization"), process.env.CRON_SECRET)) {
    return Response.json(
      { error: "غير مصرح" },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const expiryResult = await db.execute<{ expired_count: number; released_count: number }>(
      releaseExpiredReservationsQuery(),
    );
    const expiryRow = expiryResult.rows[0];
    const expiredCount = Number(expiryRow?.expired_count ?? 0);
    const releasedCount = Number(expiryRow?.released_count ?? 0);

    const cleanupResult = await db.execute<{
      cleaned_verifications: number;
      cleaned_sessions: number;
      cleaned_rate_limits: number;
    }>(cleanupExpiredSecurityRecordsQuery());
    const cleanupRow = cleanupResult.rows[0];

    if (expiredCount > 0 || releasedCount > 0) {
      try {
        revalidatePath("/admin/bookings");
        revalidatePath("/workers");
      } catch {
        // Ignore when invoked outside a Next.js request lifecycle
      }
    }

    return Response.json(
      {
        success: true,
        expiredCount,
        releasedCount,
        cleanedVerifications: Number(cleanupRow?.cleaned_verifications ?? 0),
        cleanedSessions: Number(cleanupRow?.cleaned_sessions ?? 0),
        cleanedRateLimits: Number(cleanupRow?.cleaned_rate_limits ?? 0),
        executedAt: new Date().toISOString(),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Cron expire-bookings execution error:", error);
    return Response.json(
      { success: false, error: "تعذر تنفيذ مهمة انتهاء الحجوزات المجدولة" },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}

export async function GET(request: Request) {
  return handleExpireBookingsCron(request);
}

export async function POST(request: Request) {
  return handleExpireBookingsCron(request);
}
