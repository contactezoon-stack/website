"use client";

import React, { useEffect } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { trackPageView } from "@/lib/tracking/pixel-events";

export interface PixelTrackerProps {
  nonce?: string;
  snapchatPixelId?: string | null;
  tiktokPixelId?: string | null;
  metaPixelId?: string | null;
  googleTagId?: string | null;
  twitterPixelId?: string | null;
  isTrackingEnabled?: boolean;
}

export function PixelTracker({
  nonce,
  snapchatPixelId,
  tiktokPixelId,
  metaPixelId,
  googleTagId,
  twitterPixelId,
  isTrackingEnabled = true,
}: PixelTrackerProps) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/admin");

  // Track page view automatically when public route changes (never in /admin)
  useEffect(() => {
    if (!isTrackingEnabled || isAdminRoute) return;
    trackPageView();
  }, [pathname, isTrackingEnabled, isAdminRoute]);

  if (!isTrackingEnabled || isAdminRoute) return null;

  return (
    <>
      {/* ================= 1. SNAPCHAT PIXEL ================= */}
      {snapchatPixelId && snapchatPixelId.trim().length > 0 && (
        <Script
          id="snapchat-pixel"
          nonce={nonce}
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function(e,t,n){if(e.snaptr)return;var a=e.snaptr=function()
              {a.handleRequest?a.handleRequest.apply(a,arguments):a.queue.push(arguments)};
              a.queue=[];var s='script';var r=t.createElement(s);r.async=!0;
              r.src=n;var u=t.getElementsByTagName(s)[0];
              u.parentNode.insertBefore(r,u);})(window,document,
              'https://sc-static.net/scevent.min.js');
              snaptr('init', '${snapchatPixelId.trim()}');
              snaptr('track', 'PAGE_VIEW');
            `,
          }}
        />
      )}

      {/* ================= 2. TIKTOK PIXEL ================= */}
      {tiktokPixelId && tiktokPixelId.trim().length > 0 && (
        <Script
          id="tiktok-pixel"
          nonce={nonce}
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              !function (w, d, t) {
                w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(
                var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js",o=n&&n.partner;ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};n=document.createElement("script")
                ;n.type="text/javascript",n.async=!0,n.src=r+"?sdkid="+e+"&lib="+t;e=document.getElementsByTagName("script")[0];e.parentNode.insertBefore(n,e)};
                ttq.load('${tiktokPixelId.trim()}');
                ttq.page();
              }(window, document, 'ttq');
            `,
          }}
        />
      )}

      {/* ================= 3. META (FACEBOOK / INSTAGRAM) PIXEL ================= */}
      {metaPixelId && metaPixelId.trim().length > 0 && (
        <Script
          id="meta-pixel"
          nonce={nonce}
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              !function(f,b,e,v,n,t,s)
              {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};
              if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
              n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t,s)}(window, document,'script',
              'https://connect.facebook.net/en_US/fbevents.js');
              fbq('set', 'autoConfig', false, '${metaPixelId.trim()}');
              fbq('init', '${metaPixelId.trim()}');
              fbq('track', 'PageView');
            `,
          }}
        />
      )}

      {/* ================= 4. GOOGLE TAG (GA4 / GOOGLE ADS) ================= */}
      {googleTagId && googleTagId.trim().length > 0 && (
        <>
          <Script
            id="google-tag-src"
            nonce={nonce}
          strategy="afterInteractive"
            src={`https://www.googletagmanager.com/gtag/js?id=${googleTagId.trim()}`}
          />
          <Script
            id="google-tag-init"
            nonce={nonce}
          strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${googleTagId.trim()}');
              `,
            }}
          />
        </>
      )}

      {/* ================= 5. TWITTER / X PIXEL ================= */}
      {twitterPixelId && twitterPixelId.trim().length > 0 && (
        <Script
          id="twitter-pixel"
          nonce={nonce}
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              !function(e,t,n,s,u,a){e.twq||(s=e.twq=function(){s.exe?s.exe.apply(s,arguments):s.queue.push(arguments);
              },s.version='1.1',s.queue=[],u=t.createElement(n),u.async=!0,u.src='https://static.ads-twitter.com/uwt.js',
              a=t.getElementsByTagName(n)[0],a.parentNode.insertBefore(u,a))}(window,document,'script');
              twq('config','${twitterPixelId.trim()}');
              twq('event', 'page_view');
            `,
          }}
        />
      )}
    </>
  );
}
