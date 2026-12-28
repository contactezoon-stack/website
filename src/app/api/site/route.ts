import { submitPublicBookingAction } from "@/lib/actions/bookings";
import { submitCampaignLeadAction } from "@/lib/actions/campaign-leads";
import { submitSanedRequestAction } from "@/lib/actions/saned-requests";
import { getTrackOrderByQueryAction } from "@/lib/actions/track";
import { BodySizeError, readBoundedBody } from "@/lib/security/media-policy";
import { isSameOriginRequest } from "@/lib/security/request-origin";

/**
 * Form endpoint for design v2. It runs the same validated, rate-limited actions as the classic site.
 * A plain endpoint is used because server actions re-render the page, which would reset the design script.
 */
export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return Response.json({ success: false }, { status: 403 });
  try {
    const bytes = await readBoundedBody(request.body, 8_000, request.headers.get("content-length"));
    const { action, input } = JSON.parse(bytes.toString("utf8"));
    if (!input || typeof input !== "object") return Response.json({ success: false }, { status: 400 });
    const result =
      action === "book" ? await submitPublicBookingAction(input)
        : action === "lead" ? await submitCampaignLeadAction(input)
          : action === "request" ? await submitSanedRequestAction(input)
          : action === "track" ? await getTrackOrderByQueryAction(
            String(input.query ?? ""), input.verification ? String(input.verification) : undefined)
            : null;
    if (!result) return Response.json({ success: false }, { status: 400 });
    return Response.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return Response.json({ success: false },
      { status: error instanceof BodySizeError ? 413 : error instanceof SyntaxError ? 400 : 500 });
  }
}
