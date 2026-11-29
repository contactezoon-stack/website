export const AD_CONSENT_COOKIE = "kafaa_ad_consent_v1";
export const AD_CONSENT_EVENT = "kafaa-ad-consent";

export function readAdsChoice(cookie: string): "granted" | "denied" | "unset" {
  const value = cookie.split(";").map((part) => part.trim()).find((part) => part.startsWith(AD_CONSENT_COOKIE + "="))?.split("=")[1];
  return value === "granted" || value === "denied" ? value : "unset";
}

export function mayTrackAds(path: string, cookie: string, globalPrivacyControl = false) {
  return !globalPrivacyControl && path !== "/admin" && !path.startsWith("/admin/") && readAdsChoice(cookie) === "granted";
}

export function adsConsentGranted() {
  if (typeof window === "undefined") return false;
  const browser = navigator as Navigator & { globalPrivacyControl?: boolean };
  return mayTrackAds(window.location.pathname, document.cookie, browser.globalPrivacyControl);
}

export function validPixelId(value?: string | null) {
  const id = value?.trim();
  return id && /^[A-Za-z0-9_-]{1,100}$/.test(id) ? id : null;
}
