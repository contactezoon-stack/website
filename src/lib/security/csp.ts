const advertisingDestinations = [
  "https://*.facebook.com", "https://*.facebook.net", "https://*.snapchat.com",
  "https://*.sc-static.net", "https://*.tiktok.com", "https://*.google-analytics.com",
  "https://*.googletagmanager.com", "https://*.google.com", "https://*.doubleclick.net",
  "https://*.twitter.com", "https://*.ads-twitter.com", "https://t.co",
];

export function buildContentSecurityPolicy(nonce: string, admin: boolean, development = false) {
  const ads = admin ? "" : " " + advertisingDestinations.join(" ");
  // A Saned running on the same computer, while developing only.
  const local = development ? " http://localhost:*" : "";
  const images = "'self' data: blob: https:" + local;
  const frames = admin ? "'self'" : "'self' https://www.google.com https://maps.google.com https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com";
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${development ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' data: https:",
    "img-src " + images,
    "media-src 'self' blob: https:" + local,
    `connect-src 'self'${admin ? " https://*.r2.cloudflarestorage.com" : ""}${development ? " ws: wss:" : ""}${ads}`,
    "frame-src " + frames + ads,
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
  ].join("; ");
}
