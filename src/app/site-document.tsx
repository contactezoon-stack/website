import React, { Suspense } from "react";
import type { Metadata } from "next";
import localFont from "next/font/local";
import { Plus_Jakarta_Sans } from "next/font/google";
import { I18nProvider } from "@/i18n/context";
import { SettingsProvider } from "@/context/settings-context";
import { SweetAlertContainer } from "@/components/ui/sweet-alert";
import { RouteTopLoader } from "@/components/ui/route-top-loader";
import "./globals.css";

const aktivGrotesk = localFont({
  src: [
    {
      path: "../../public/fonts/AktivGrotesk-Regular.otf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/AktivGrotesk-XBold.otf",
      weight: "700 900",
      style: "normal",
    },
  ],
  variable: "--font-aktiv",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

export const publicMetadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://kfr.sa"),
  title: "شركة كفاءة للإستقدام | ترخيص مساند 4027836",
  description:
    "المنصة الرسمية لشركة كفاءة للإستقدام - استقدام العمالة المنزلية المعتمدة وفق اشتراطات وزارة الموارد البشرية والتنمية الاجتماعية ومنصة مساند. اختيار موثوق وسريع بدون تعقيد.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "شركة كفاءة للإستقدام | ترخيص مساند 4027836",
    description:
      "استقدام العمالة المنزلية المعتمدة وفق اشتراطات وزارة الموارد البشرية والتنمية الاجتماعية ومنصة مساند.",
    locale: "ar_SA",
    type: "website",
    images: [{ url: "/logo.png", width: 512, height: 512, alt: "شركة كفاءة للإستقدام" }],
  },
  keywords: [
    "استقدام كفاءة",
    "شركة استقدام",
    "مكتب استقدام",
    "استقدام عمالة منزلية",
    "عاملات فلبين",
    "عاملات إندونيسيا",
    "عاملات كينيا",
    "عاملات أوغندا",
    "مساند",
    "ترخيص 4027836",
  ],
  authors: [{ name: "شركة كفاءة للإستقدام" }],
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon.png", type: "image/png", sizes: "32x32" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    shortcut: "/icon.svg",
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

import { cookies, headers } from "next/headers";
import { defaultLocale, type Locale, localeDirections } from "@/i18n/config";
import { ThemeProvider, ColorMode, BrandTheme } from "@/lib/theme/theme-context";
import { getSystemSettingsAction } from "@/lib/actions/settings";
import { getPublicSupportStaffAction } from "@/lib/actions/users-admin";
import { sanedLinked } from "@/lib/saned/client";
import { SiteExtrasProvider } from "@/context/site-extras";
import { PublicTracking } from "@/components/tracking/public-tracking";
import { safeBrandColor, safeBrandFont } from "@/lib/security/theme";
import { publicDomain } from "@/lib/r2";
import { getBrandFontById, resolveFontFamilyCss } from "@/lib/theme/fonts-config";

export default async function SiteDocument({ children, tracking = false }: { children: React.ReactNode; tracking?: boolean }) {
  const [cookieStore, requestHeaders] = await Promise.all([cookies(), headers()]);
  const nonce = requestHeaders.get("x-nonce") ?? undefined;
  const rawLocale = cookieStore.get("NEXT_LOCALE")?.value;
  const initialLocale: Locale = rawLocale === "en" ? "en" : defaultLocale;
  const initialDir = localeDirections[initialLocale];

  const rawThemeMode = cookieStore.get("KAFAA_THEME_MODE")?.value as ColorMode | undefined;
  const initialThemeMode: ColorMode =
    rawThemeMode && ["light", "dark", "system"].includes(rawThemeMode)
      ? rawThemeMode
      : "system";

  const rawBrandTheme = cookieStore.get("KAFAA_BRAND_THEME")?.value as BrandTheme | undefined;
  const initialBrandTheme: BrandTheme =
    rawBrandTheme && ["teal", "navy", "emerald", "burgundy", "custom"].includes(rawBrandTheme)
      ? rawBrandTheme
      : "teal";

  // Fetch tracking pixels configuration
  const [settingsRes, staff] = await Promise.all([getSystemSettingsAction().catch(() => null), tracking ? getPublicSupportStaffAction() : []]);
  const settings = settingsRes?.settings;
  const customFont = safeBrandFont(settings?.customFontUrl, publicDomain);
  const currentFontObj = getBrandFontById(settings?.brandFont);
  const resolvedFontFamily = resolveFontFamilyCss(settings?.brandFont, customFont);

  return (
    <html
      lang={initialLocale}
      dir={initialDir}
      data-brand-theme={initialBrandTheme}
      className={`${aktivGrotesk.variable} ${plusJakarta.variable} ${initialThemeMode === "dark" ? "dark" : ""} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {currentFontObj?.googleFontUrl && (
          <>
            <link rel="preconnect" href="https://fonts.googleapis.com" />
            <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
            <link rel="stylesheet" href={currentFontObj.googleFontUrl} />
          </>
        )}
        <script nonce={nonce}
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const mode = localStorage.getItem('kafaa-theme-mode');
                const theme = localStorage.getItem('kafaa-brand-theme');
                if (theme) document.documentElement.setAttribute('data-brand-theme', theme);
                if (mode === 'dark' || (!mode && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                  document.documentElement.classList.add('dark');
                } else if (mode === 'light') {
                  document.documentElement.classList.remove('dark');
                }
                const p = localStorage.getItem('kafaa-brand-primary');
                const h = localStorage.getItem('kafaa-brand-heading');
                const b = localStorage.getItem('kafaa-brand-bg');
                const t = localStorage.getItem('kafaa-brand-text');
                const f = localStorage.getItem('kafaa-brand-font');
                const isDark = mode === 'dark' || (!mode && window.matchMedia('(prefers-color-scheme: dark)').matches);
                if (p) {
                  document.documentElement.style.setProperty('--primary', p);
                  document.documentElement.style.setProperty('--color-primary', p);
                }
                if (!isDark) {
                  if (h) {
                    document.documentElement.style.setProperty('--navy', h);
                    document.documentElement.style.setProperty('--color-navy', h);
                  }
                  if (b) {
                    document.documentElement.style.setProperty('--background', b);
                    document.documentElement.style.setProperty('--color-background', b);
                  }
                  if (t) {
                    document.documentElement.style.setProperty('--foreground', t);
                    document.documentElement.style.setProperty('--color-foreground', t);
                  }
                }
                if (f) {
                  document.documentElement.style.setProperty('--font-brand', f);
                  document.documentElement.style.setProperty('--font-sans', f);
                  document.documentElement.style.setProperty('--font-heading', f);
                }
              } catch (e) {}
            `,
          }}
        />
        {settings && (
          <style
            id="dynamic-brand-styles"
            dangerouslySetInnerHTML={{
              __html: `
                ${
                  settings.brandFont === "custom" && customFont
                    ? `
                    @font-face {
                      font-family: 'KafaaCustomFont';
                      src: url('${customFont}');
                      font-display: swap;
                    }
                  `
                    : ""
                }
                :root {
                  ${safeBrandColor(settings.brandPrimaryColor) ? `--primary: ${safeBrandColor(settings.brandPrimaryColor)}; --color-primary: ${safeBrandColor(settings.brandPrimaryColor)};` : ""}
                  ${safeBrandColor(settings.brandHeadingColor) ? `--navy: ${safeBrandColor(settings.brandHeadingColor)}; --color-navy: ${safeBrandColor(settings.brandHeadingColor)};` : ""}
                  ${safeBrandColor(settings.brandBackgroundColor) ? `--background: ${safeBrandColor(settings.brandBackgroundColor)}; --color-background: ${safeBrandColor(settings.brandBackgroundColor)};` : ""}
                  ${safeBrandColor(settings.brandTextColor) ? `--foreground: ${safeBrandColor(settings.brandTextColor)}; --color-foreground: ${safeBrandColor(settings.brandTextColor)};` : ""}
                  --font-brand: ${resolvedFontFamily};
                  --font-sans: ${resolvedFontFamily};
                  --font-heading: ${resolvedFontFamily};
                }
              `,
            }}
          />
        )}
      </head>
      <body
        className={`${aktivGrotesk.className} min-h-full flex flex-col bg-background text-foreground selection:bg-primary/20 selection:text-primary transition-colors duration-300`}
      >
        <ThemeProvider initialMode={initialThemeMode} initialBrandTheme={initialBrandTheme}>
          <Suspense fallback={null}>
            <RouteTopLoader />
          </Suspense>
          <SettingsProvider initialSettings={settings}>
            <I18nProvider initialLocale={initialLocale}>
              {tracking ? (
                <SiteExtrasProvider linked={sanedLinked()} staff={staff}>
                  {children}
                </SiteExtrasProvider>
              ) : (
                children
              )}
              {tracking && <PublicTracking nonce={nonce} isTrackingEnabled={settings?.isTrackingEnabled}
                snapchatPixelId={settings?.snapchatPixelId} tiktokPixelId={settings?.tiktokPixelId}
                metaPixelId={settings?.metaPixelId} googleTagId={settings?.googleTagId}
                twitterPixelId={settings?.twitterPixelId} />}
              <SweetAlertContainer />
            </I18nProvider>
          </SettingsProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
