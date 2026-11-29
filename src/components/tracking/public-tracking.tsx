"use client";

import { useSyncExternalStore } from "react";
import { useTranslation } from "@/i18n/context";
import { AD_CONSENT_COOKIE, AD_CONSENT_EVENT, adsConsentGranted, readAdsChoice, validPixelId } from "@/lib/tracking/consent";
import { PixelTracker, type PixelTrackerProps } from "./pixel-tracker";

function subscribe(callback: () => void) {
  const storageChanged = (event: StorageEvent) => {
    if (event.key !== AD_CONSENT_COOKIE) return;
    if (event.newValue === "denied") window.location.reload();
    else callback();
  };
  window.addEventListener(AD_CONSENT_EVENT, callback);
  window.addEventListener("storage", storageChanged);
  return () => {
    window.removeEventListener(AD_CONSENT_EVENT, callback);
    window.removeEventListener("storage", storageChanged);
  };
}

function readChoice() {
  const browser = navigator as Navigator & { globalPrivacyControl?: boolean };
  return browser.globalPrivacyControl ? "blocked" : readAdsChoice(document.cookie);
}

function writeChoice(choice: "granted" | "denied") {
  const revokeLoadedScripts = choice === "denied" && adsConsentGranted();
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${AD_CONSENT_COOKIE}=${choice}; Max-Age=15552000; Path=/; SameSite=Lax${secure}`;
  try { localStorage.setItem(AD_CONSENT_COOKIE, choice); } catch {}
  if (revokeLoadedScripts) window.location.reload();
  else window.dispatchEvent(new Event(AD_CONSENT_EVENT));
}

export function PublicTracking({ nonce, ...settings }: PixelTrackerProps) {
  const { locale } = useTranslation();
  const english = locale === "en";
  const choice = useSyncExternalStore(subscribe, readChoice, () => "blocked");
  const pixels = {
    snapchatPixelId: validPixelId(settings.snapchatPixelId),
    tiktokPixelId: validPixelId(settings.tiktokPixelId),
    metaPixelId: validPixelId(settings.metaPixelId),
    googleTagId: validPixelId(settings.googleTagId),
    twitterPixelId: validPixelId(settings.twitterPixelId),
  };
  if (!nonce || !settings.isTrackingEnabled || !Object.values(pixels).some(Boolean) || choice === "blocked") return null;
  return (
    <>
      {choice === "granted" && <PixelTracker {...pixels} nonce={nonce} />}
      {choice === "unset" ? (
        <aside aria-label={english ? "Advertising preferences" : "تفضيلات الإعلانات"} className="fixed inset-x-3 bottom-3 z-[100] mx-auto max-w-md rounded-xl border bg-background px-4 py-3 text-sm text-foreground shadow-lg">
          <p>{english ? "Allow optional advertising measurement?" : "هل تسمح بقياس الإعلانات الاختياري؟"}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" onClick={() => writeChoice("denied")} className="rounded-md border px-3 py-2">{english ? "Decline" : "رفض"}</button>
            <button type="button" onClick={() => writeChoice("granted")} className="rounded-md border px-3 py-2">{english ? "Allow" : "سماح"}</button>
          </div>
        </aside>
      ) : (
        <aside aria-label={english ? "Advertising preferences" : "تفضيلات الإعلانات"} className="bg-background px-4 py-2 text-center text-xs text-foreground">
          <button type="button" onClick={() => writeChoice(choice === "granted" ? "denied" : "granted")} className="underline">
            {choice === "granted" ? (english ? "Withdraw advertising consent" : "سحب موافقة الإعلانات") : (english ? "Allow advertising measurement" : "السماح بقياس الإعلانات")}
          </button>
        </aside>
      )}
    </>
  );
}
