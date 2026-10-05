import React, { Suspense } from "react";
import type { Metadata } from "next";
import localFont from "next/font/local";
import { Plus_Jakarta_Sans } from "next/font/google";
import { I18nProvider } from "@/i18n/context";
import { SweetAlertContainer } from "@/components/ui/sweet-alert";
import { RouteTopLoader } from "@/components/ui/route-top-loader";
import "./globals.css";

const bigVesta = localFont({
  src: "../../public/fonts/BigVesta-Arabic-Regular.ttf",
  variable: "--font-bigvesta",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "مكتب كفاءة للإستقدام | ترخيص مساند 4027836",
  description:
    "المنصة الرسمية لمكتب كفاءة للإستقدام - استقدام العمالة المنزلية المعتمدة وفق اشتراطات وزارة الموارد البشرية والتنمية الاجتماعية ومنصة مساند. اختيار موثوق وسريع بدون تعقيد.",
  keywords: [
    "استقدام كفاءة",
    "مكتب استقدام",
    "استقدام عمالة منزلية",
    "عاملات فلبين",
    "عاملات إندونيسيا",
    "عاملات كينيا",
    "عاملات أوغندا",
    "مساند",
    "ترخيص 4027836",
  ],
  authors: [{ name: "مكتب كفاءة للإستقدام" }],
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

import { cookies } from "next/headers";
import { defaultLocale, type Locale, localeDirections } from "@/i18n/config";

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const rawLocale = cookieStore.get("NEXT_LOCALE")?.value;
  const initialLocale: Locale = rawLocale === "en" ? "en" : defaultLocale;
  const initialDir = localeDirections[initialLocale];

  return (
    <html
      lang={initialLocale}
      dir={initialDir}
      className={`${bigVesta.variable} ${plusJakarta.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body
        className={`${bigVesta.className} min-h-full flex flex-col bg-background text-foreground selection:bg-primary/20 selection:text-primary`}
      >
        <Suspense fallback={null}>
          <RouteTopLoader />
        </Suspense>
        <I18nProvider initialLocale={initialLocale}>
          {children}
          <SweetAlertContainer />
        </I18nProvider>
      </body>
    </html>
  );
}
