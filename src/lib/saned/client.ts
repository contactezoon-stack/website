import { cache } from "react";
import type { SanedCv } from "./map";

// The link with Saned (ساند), the office's system: workers, bookings and orders' progress. It works only while
// SANED_KEY is set; without it the site is exactly as it was before. Guide: https://getsaned.com/api/site/guide
// Server side only: the key must never reach the browser.

const BASE = (process.env.SANED_URL || "https://getsaned.com").replace(/\/+$/, "");
const TAG = "saned-cvs";
/** A held or picked worker shows so in the list within a minute. */
const FRESH_SECONDS = 60;
/** How long the last good list may stand in when Saned can't be reached. */
const STAND_IN_MS = 5 * 60_000;
const PAGE = 100;

export const sanedCacheTag = TAG;
export const sanedLinked = () => Boolean(process.env.SANED_KEY?.trim());

export type SanedReply<T> = { ok: true; data: T; total?: number } | { ok: false; status: number; error: string; message: string; fields?: Record<string, string> };

async function call<T>(path: string, init: RequestInit & { next?: { revalidate: number; tags: string[] } }): Promise<SanedReply<T>> {
  try {
    const res = await fetch(`${BASE}/api/site/v1/${path}`, {
      ...init,
      headers: { Authorization: `Bearer ${process.env.SANED_KEY!.trim()}`, ...(init.body ? { "Content-Type": "application/json" } : {}) },
      signal: AbortSignal.timeout(10_000),
    });
    const body = await res.json().catch(() => null);
    if (res.ok && body && "data" in body) return { ok: true, data: body.data as T, total: body.pagination?.total };
    return { ok: false, status: res.status, error: body?.error ?? "unknown", message: body?.message ?? "", fields: body?.fields };
  } catch (error) {
    return { ok: false, status: 0, error: "unreachable", message: error instanceof Error ? error.name : "" };
  }
}

const send = <T>(path: string, body: unknown) => call<T>(path, { method: "POST", cache: "no-store", body: JSON.stringify(body) });

const passing = (status: number) => status === 0 || status === 429 || status >= 500;
const lastGood: Partial<Record<SanedCv["type"], { at: number; cvs: SanedCv[] }>> = {};

/** Every worker offered for recruitment, or for rent. When the link is off or Saned can't be reached: none, and a line in the log. */
export async function sanedCvs(type: SanedCv["type"] = "recruitment"): Promise<SanedCv[]> {
  // The minute is part of the address (Saned ignores it): Next would otherwise hand the first visitor after a quiet
  // night last evening's list, and only then ask for a new one.
  const minute = Math.floor(Date.now() / (FRESH_SECONDS * 1000));
  const page = (offset: number) => call<SanedCv[]>(`cvs?type=${type}&limit=${PAGE}&offset=${offset}&t=${minute}`, { method: "GET", next: { revalidate: FRESH_SECONDS, tags: [TAG] } });
  const first = await page(0);
  if (!first.ok) {
    console.error(`Saned: workers not read (${first.status} ${first.error})`);
    const last = lastGood[type];
    return passing(first.status) && last && Date.now() - last.at < STAND_IN_MS ? last.cvs : [];
  }
  const rest = await Promise.all(Array.from({ length: Math.max(0, Math.ceil((first.total ?? 0) / PAGE) - 1) }, (_, i) => page((i + 1) * PAGE)));
  const all = [first, ...rest].flatMap((r) => (r.ok ? r.data : []));
  const cvs = [...new Map(all.map((cv) => [cv.code, cv])).values()];
  lastGood[type] = { at: Date.now(), cvs };
  return cvs;
}

/** One worker as she is this moment; null once she's gone. Throws when Saned can't be reached, so a passing fault isn't shown as «not found». */
export const sanedCv = cache(async (code: string): Promise<SanedCv | null> => {
  if (!/^[A-Za-z0-9]{4,12}$/.test(code)) return null;
  const res = await call<SanedCv>(`cvs/${code.toUpperCase()}`, { method: "GET", cache: "no-store" });
  if (res.ok) return res.data.type === "recruitment" ? res.data : null;
  if (passing(res.status)) throw new Error(`Saned: worker not read (${res.status} ${res.error})`);
  if (res.status !== 404) console.error(`Saned: worker not read (${res.status} ${res.error})`);
  return null;
});

export type SanedBooking = { reference: string; held_until: string | null };
export const sanedBook = (body: { cv_code: string; name: string; phone: string; city: string | null; message: string | null; consent: true }) => send<SanedBooking>("requests", body);

/** A special request (no `cv_code`), or renting one of the office's workers. */
export const sanedRequest = (body: {
  type: SanedCv["type"];
  cv_code: string | null;
  nationality: string | null;
  profession: string | null;
  name: string;
  phone: string;
  city: string | null;
  message: string | null;
  rental_start?: string | null;
  rental_period?: string | null;
  rental_quantity?: number | null;
  consent: true;
}) => send<SanedBooking>("requests", body);

export type SanedProgress =
  | { type: "request"; reference: string; status: "new" | "contacted" | "converted" | "cancelled"; status_label: string; held_until: string | null }
  | {
      type: "order";
      reference: string | null;
      status: "in_progress" | "done" | "cancelled";
      status_label: string;
      steps: { key: string; label: string; state: "done" | "current" | "todo" }[];
      expected_arrival: string | null;
      arrival_date: string | null;
    };
export const sanedTrack = (number: string, phoneLast4: string) => send<SanedProgress>("track", { number, phone_last4: phoneLast4 });
