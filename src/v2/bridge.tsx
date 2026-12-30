"use client";

import { useEffect } from "react";
import type { submitPublicBookingAction } from "@/lib/actions/bookings";
import type { submitCampaignLeadAction } from "@/lib/actions/campaign-leads";
import type { submitSanedRequestAction } from "@/lib/actions/saned-requests";
import type { getTrackOrderByQueryAction } from "@/lib/actions/track";
import { trackContactWhatsApp, trackLeadConversion } from "@/lib/tracking/pixel-events";
import type { SiteData } from "./data";

type Booking = Parameters<typeof submitPublicBookingAction>[0];
type SanedRequest = Parameters<typeof submitSanedRequestAction>[0];
type Lead = Parameters<typeof submitCampaignLeadAction>[0];

async function post<T>(action: "book" | "lead" | "request" | "track", input: object): Promise<T> {
  const response = await fetch("/api/site", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, input }),
  });
  return response.json();
}

const api = {
  async book(input: Booking) {
    const result = await post<Awaited<ReturnType<typeof submitPublicBookingAction>>>("book", input);
    if (result.success) trackLeadConversion({ name: input.clientName, phone: input.clientPhone, source: "cv_booking_modal" });
    return result;
  },
  async lead(input: Lead) {
    const result = await post<Awaited<ReturnType<typeof submitCampaignLeadAction>>>("lead", input);
    if (result.success) {
      trackLeadConversion({
        name: input.fullName,
        phone: input.phone,
        source: input.campaignSlug === "offer" ? "campaign_landing_page" : "contact_page_form",
      });
    }
    return result;
  },
  async request(input: SanedRequest) {
    const result = await post<Awaited<ReturnType<typeof submitSanedRequestAction>>>("request", input);
    if (result.success) trackLeadConversion({ name: input.name, phone: input.phone, source: input.cvCode ? "rental_request" : "special_request" });
    return result;
  },
  track: (query: string, verification?: string) => 
    post<Awaited<ReturnType<typeof getTrackOrderByQueryAction>>>("track", { query, verification }),
};

export type SiteApi = typeof api;

let started = false;

export function SiteBridge({ data }: { data: SiteData }) {
  useEffect(() => {
    if (started) return;
    started = true;
    document.documentElement.dataset.ready = "1";
    void Promise.all([import("./app"), data.lang === "en" ? import("./en") : null])
      .then(([{ start }, words]) => start(data, api, words?.EN));
    document.addEventListener("click", (event) => {
      const link = (event.target as Element).closest?.('a[href*="api.whatsapp.com"]');
      if (link) trackContactWhatsApp(link.classList.contains("wa-float") ? "floating_button" : "site_link");
    });
  }, [data]);
  return null;
}
