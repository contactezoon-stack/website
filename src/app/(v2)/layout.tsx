import { headers } from "next/headers";
import { IBM_Plex_Sans_Arabic, Readex_Pro } from "next/font/google";
import { I18nProvider } from "@/i18n/context";
import { PublicTracking } from "@/components/tracking/public-tracking";
import { getContact } from "@/v2/data";
import { getLang } from "@/v2/lang";
import "@/v2/site.css";

const readex = Readex_Pro({ subsets: ["arabic", "latin"], variable: "--font-readex", display: "swap" });
const plex = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex",
  display: "swap",
});

// "js" lets entrance animations hide content first; drop it again if the page script never arrives.
const BOOT = `(function(){var h=document.documentElement;h.classList.add('js');window.__preT=performance.now();setTimeout(function(){if(!h.dataset.ready){h.classList.remove('js');var p=document.getElementById('pre');if(p)p.style.display='none'}},7000)})()`;

export default async function DesignV2Layout({ children }: { children: React.ReactNode }) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  const [{ settings }, lang] = await Promise.all([getContact(), getLang()]);
  return (
    <html lang={lang} dir={lang === "en" ? "ltr" : "rtl"} className={`${readex.variable} ${plex.variable}`} suppressHydrationWarning>
      <head>
        <script nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: BOOT }} />
      </head>
      <body suppressHydrationWarning>
        {children}
        <I18nProvider initialLocale={lang}>
          <PublicTracking nonce={nonce} isTrackingEnabled={settings?.isTrackingEnabled}
            snapchatPixelId={settings?.snapchatPixelId} tiktokPixelId={settings?.tiktokPixelId}
            metaPixelId={settings?.metaPixelId} googleTagId={settings?.googleTagId}
            twitterPixelId={settings?.twitterPixelId} />
        </I18nProvider>
      </body>
    </html>
  );
}
