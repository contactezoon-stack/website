"use server";

import { revalidatePath } from "next/cache";
import { sanedLinked, sanedRequest } from "@/lib/saned/client";
import { refreshSanedCvs } from "@/lib/saned/refresh";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { REQUEST_PROFESSIONS, requestMessage, sanedRequestSchema, type SanedRequestInput } from "@/lib/validations/saned-request";

type Result = { success: true; reference: string } | { success: false; error: string };

const LATER = "تعذر إرسال الطلب، يرجى المحاولة لاحقاً أو التواصل معنا عبر واتساب";

/** A special request, or renting one of the office's workers. Both reach the office in Saned («طلبات الموقع»). */
export async function submitSanedRequestAction(raw: SanedRequestInput): Promise<Result> {
  try {
    if (!sanedLinked()) return { success: false, error: LATER };
    const rl = await enforceRateLimit({ namespace: "public_booking", limit: 10, windowMs: 10 * 60 * 1000 });
    if (!rl.allowed) return { success: false, error: `تم إرسال عدد كبير من الطلبات مؤقتاً. يرجى المحاولة بعد ${rl.retryAfterSec} ثانية.` };
    const parsed = sanedRequestSchema.safeParse(raw);
    if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? "تأكد من البيانات" };
    const d = parsed.data;
    const res = await sanedRequest({
      type: d.type,
      cv_code: d.cvCode?.toUpperCase() ?? null,
      nationality: d.nationality,
      profession: REQUEST_PROFESSIONS.find((p) => p.id === d.profession)?.nameAr ?? null,
      name: d.name,
      phone: d.phone,
      city: d.city || null,
      message: requestMessage(d),
      ...(d.type === "rental" && { rental_start: d.rentalStart || null, rental_period: d.rentalQuantity ? d.rentalPeriod : null, rental_quantity: d.rentalPeriod ? d.rentalQuantity : null }),
      consent: true,
    });
    if (d.cvCode && (res.ok || res.status === 404 || res.status === 409)) {
      refreshSanedCvs();
      revalidatePath("/rental");
    }
    if (res.ok) return { success: true, reference: res.data.reference };
    // Saned's own words are for the customer in these; anything else stays in the log.
    if ([404, 409, 422, 429].includes(res.status)) return { success: false, error: Object.values(res.fields ?? {})[0] || res.message };
    console.error(`Saned: request not sent (${res.status} ${res.error})`);
  } catch (error) {
    console.error("Failed to send a request to Saned:", error);
  }
  return { success: false, error: LATER };
}
