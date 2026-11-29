"use server";

import { createHash } from "node:crypto";
import { db } from "@/db";
import { recruitmentContracts, clients, workerCvs, users } from "@/db/schema";
import { eq, or, and, sql, type SQL } from "drizzle-orm";
import type { TrackSearchResult } from "@/types/track";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { normalizeDigits } from "@/lib/utils/digits";
import {
  mapDatabaseContractToPublicSummary,
  mapDatabaseContractToTrackOrder,
  verifyContractOwnerFactor,
} from "@/lib/functional/track-mapper";
import { findBookingTrackingStatus } from "@/lib/functional/booking-tracking";

/**
 * Look up a booking status (KFR-ORD-...) or search public contract status.
 * Unverified contract lookups return ONLY a sanitized milestone summary with zero PII.
 * Full contract details are unlocked only after verifying a secondary owner factor.
 */
export async function getTrackOrderByQueryAction(
  searchQuery: string,
  verificationInput?: string,
): Promise<TrackSearchResult> {
  try {
    const rl = await enforceRateLimit({
      namespace: "public_track",
      limit: 20,
      windowMs: 5 * 60 * 1000,
    });
    if (!rl.allowed) {
      return { success: false, error: "rate_limited" };
    }

    const rawNormalized = normalizeDigits(searchQuery || "");

    if (!rawNormalized || rawNormalized.length < 5) {
      return { success: false, error: "invalid_or_short_query" };
    }

    const bookingCode = rawNormalized.toUpperCase();
    if (bookingCode.startsWith("KFR-ORD-")) {
      if (!/^KFR-ORD-[0-9]{4}-[0-9]{4}$/.test(bookingCode)) {
        return { success: false, error: "not_found" };
      }
      const booking = await findBookingTrackingStatus(db, bookingCode);
      return booking ? { success: true, booking } : { success: false, error: "not_found" };
    }

    const cleanDigits = rawNormalized.replace(/\D/g, "");
    const isTenDigits = cleanDigits.length === 10;
    const serialMatch = rawNormalized.toUpperCase().match(/^(?:ORD|MSN)-(\d+)$/);
    const parsedSerial = serialMatch ? Number.parseInt(serialMatch[1], 10) : null;

    const matchConditions = [
      isTenDigits ? eq(recruitmentContracts.visaNumber, cleanDigits) : undefined,
      isTenDigits ? eq(clients.nationalId, cleanDigits) : undefined,
      eq(recruitmentContracts.musanedContractNumber, rawNormalized),
      cleanDigits.length >= 6 ? eq(recruitmentContracts.musanedContractNumber, cleanDigits) : undefined,
      eq(recruitmentContracts.intermediaryNumber, rawNormalized),
      parsedSerial !== null && Number.isFinite(parsedSerial)
        ? eq(recruitmentContracts.serialNumber, parsedSerial)
        : undefined,
      eq(workerCvs.referenceCode, rawNormalized.toUpperCase()),
      cleanDigits.length >= 9 ? eq(clients.primaryPhone, rawNormalized) : undefined,
    ].filter(Boolean);

    if (matchConditions.length === 0) {
      return { success: false, error: "not_found" };
    }

    const rows = await db
      .select({
        contract: recruitmentContracts,
        client: clients,
        worker: workerCvs,
        employee: users,
      })
      .from(recruitmentContracts)
      .leftJoin(clients, eq(recruitmentContracts.clientId, clients.id))
      .leftJoin(workerCvs, eq(recruitmentContracts.workerCvId, workerCvs.id))
      .leftJoin(users, eq(recruitmentContracts.assignedEmployeeId, users.id))
      .where(
        and(
          or(
            eq(recruitmentContracts.isArchived, false),
            and(
              eq(recruitmentContracts.isArchived, true),
              sql`COALESCE(${recruitmentContracts.archiveReason}, '') NOT ILIKE '%cancel%'`,
            ),
          ),
          or(...matchConditions.filter((condition): condition is SQL => Boolean(condition))),
        ),
      )
      .limit(1);

    if (rows.length > 0 && rows[0].contract) {
      const match = rows[0];
      const cleanVerifier = normalizeDigits(verificationInput || "").trim();

      if (!cleanVerifier) {
        return {
          success: true,
          summary: mapDatabaseContractToPublicSummary(match.contract, rawNormalized),
        };
      }

      const verifyRl = await enforceRateLimit({
        namespace: "public_track_verify",
        identifier: createHash("sha256").update(rawNormalized.toUpperCase()).digest("hex"),
        limit: 6,
        windowMs: 15 * 60 * 1000,
      });
      if (!verifyRl.allowed) {
        return { success: false, error: "rate_limited" };
      }

      const verified = verifyContractOwnerFactor({
        searchQuery: rawNormalized,
        verificationInput: cleanVerifier,
        clientNationalId: match.client?.nationalId,
        clientPrimaryPhone: match.client?.primaryPhone,
        clientSecondaryPhone: match.client?.secondaryPhone,
        contractVisaNumber: match.contract.visaNumber,
      });

      if (!verified) {
        return { success: false, error: "verification_failed" };
      }

      const trackOrder = mapDatabaseContractToTrackOrder(
        match.contract,
        match.client,
        match.worker,
        match.employee,
      );
      return { success: true, data: trackOrder };
    }

    return { success: false, error: "not_found" };
  } catch (error: unknown) {
    console.error("Error in getTrackOrderByQueryAction:", error);
    return { success: false, error: "server_error" };
  }
}
