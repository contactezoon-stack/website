"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FloatingContact } from "@/components/floating-contact";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { RequestDialog, SpecialRequestButton, SpecialRequestStrip } from "@/components/requests/request-dialog";
import { SiteDialog } from "@/components/ui/site-dialog";
import { WhatsAppIcon } from "@/components/ui/social-icons";
import { useSystemSettings } from "@/context/settings-context";
import { useTranslation } from "@/i18n/context";
import { trackContactWhatsApp } from "@/lib/tracking/pixel-events";
import type { WorkerCV } from "@/types/worker";

export interface RentalWorker {
  worker: WorkerCV;
  skills: string[];
  about: string | null;
}

const MARITAL_EN: Record<string, string> = { single: "Single", married: "Married", divorced: "Divorced", widowed: "Widowed" };
const MARITAL_AR: Record<string, [woman: string, man: string]> = { single: ["عزباء", "أعزب"], married: ["متزوجة", "متزوج"], divorced: ["مطلقة", "مطلق"], widowed: ["أرملة", "أرمل"] };

const yearsAr = (n: number) => (n === 1 ? "سنة" : n === 2 ? "سنتين" : n <= 10 ? `${n} سنوات` : `${n} سنة`);

/** What is known about her, a line for each. What her CV doesn't say isn't shown. */
function facts({ worker: w }: RentalWorker, isAr: boolean): [string, string][] {
  const man = w.gender === "male";
  const rows: [string, string | null][] = [
    [isAr ? "العمر" : "Age", w.age ? (isAr ? `${w.age} سنة` : `${w.age}`) : null],
    [isAr ? "الديانة" : "Religion", w.religion === "unknown" ? null : w.religion === "muslim" ? (isAr ? (man ? "مسلم" : "مسلمة") : "Muslim") : isAr ? (man ? "غير مسلم" : "غير مسلمة") : "Non-Muslim"],
    [isAr ? "الحالة الاجتماعية" : "Marital status", (isAr ? MARITAL_AR[w.maritalStatus]?.[man ? 1 : 0] : MARITAL_EN[w.maritalStatus]) ?? null],
    [isAr ? "سنوات الخبرة" : "Years of experience", w.experienceYears ? String(w.experienceYears) : null],
    [isAr ? "اللغات" : "Languages", w.saned?.languages.join(isAr ? "، " : ", ") || null],
  ];
  return rows.filter((r): r is [string, string] => Boolean(r[1]));
}

/** The office's own workers for rent, apart from the recruitment CVs. */
export function RentalView({ workers }: { workers: RentalWorker[] }) {
  const { locale, direction } = useTranslation();
  const { getWhatsAppUrl } = useSystemSettings();
  const isAr = locale === "ar";
  const [shown, setShown] = useState<RentalWorker | null>(null);
  const [asked, setAsked] = useState<RentalWorker | null>(null);
  const nameOf = (w: WorkerCV) => (isAr ? w.fullNameAr : w.fullNameEn);
  const kindOf = (w: WorkerCV) => (isAr ? `${w.nationalityAr} · ${w.professionAr}` : `${w.nationalityEn} · ${w.professionEn}`);
  const chat = (w: WorkerCV) =>
    getWhatsAppUrl(isAr ? `السلام عليكم، أود الاستفسار عن تأجير (${w.fullNameAr}) بالكود [${w.referenceCode}] من جنسية (${w.nationalityAr}).` : `Hello, I would like to ask about renting (${w.fullNameEn}), code [${w.referenceCode}], from ${w.nationalityEn}.`);

  const actions = (x: RentalWorker) => (
    <div className="flex gap-2">
      <button
        type="button"
        disabled={x.worker.status === "reserved"}
        onClick={() => {
          setShown(null);
          setAsked(x);
        }}
        className={`min-h-11 flex-1 rounded-xl px-4 text-sm font-bold ${x.worker.status === "reserved" ? "cursor-not-allowed bg-slate-200 text-slate-700 dark:bg-white/10 dark:text-slate-300" : "cursor-pointer bg-[#207281] text-white transition-colors hover:bg-[#185864]"}`}
      >
        {x.worker.status === "reserved" ? (isAr ? "محجوزة حالياً" : "Reserved") : isAr ? "طلب تأجير" : "Request to rent"}
      </button>
      <a
        href={chat(x.worker)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackContactWhatsApp("rental")}
        aria-label={isAr ? "استفسار واتساب" : "Ask on WhatsApp"}
        title={isAr ? "استفسار واتساب" : "Ask on WhatsApp"}
        className="flex min-h-11 w-12 shrink-0 items-center justify-center rounded-xl bg-[#15803d] text-white transition-colors hover:bg-[#166534]"
      >
        <WhatsAppIcon className="size-5 fill-white" />
      </a>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#f8fafb] text-[#0a2c3d] dark:text-white" dir={direction}>
      <Navbar />
      <main className="flex-1">
        <section className="bg-[#0a2c3d] pt-28 pb-12 text-white sm:pt-36">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
            <nav className="mb-5 flex items-center gap-2 text-xs text-white/70">
              <Link href="/" className="hover:text-white">
                {isAr ? "الرئيسية" : "Home"}
              </Link>
              <span>/</span>
              <span className="font-bold text-white">{isAr ? "عاملات التأجير" : "Workers for rent"}</span>
            </nav>
            <h1 className="text-3xl font-bold sm:text-4xl">{isAr ? "عاملات التأجير" : "Workers for rent"}</h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
              {isAr ? "عاملات متوفرات داخل المملكة للتأجير. اختر العاملة وأرسل طلبك، ونتواصل معك للاتفاق على المدة والسعر." : "Workers already in the Kingdom, available for rent. Choose one and send your request, and we will contact you to agree on the duration and price."}
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
          {workers.length === 0 ? (
            <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-[#144358]">
              <h2 className="text-lg font-bold">{isAr ? "لا توجد عاملات متاحات للتأجير حالياً" : "No workers are available for rent right now"}</h2>
              <p className="mt-2 mb-5 text-sm text-slate-600 dark:text-slate-300">{isAr ? "أرسل لنا ما تحتاجه، ونتواصل معك عند توفر المناسب." : "Tell us what you need and we will contact you when someone suitable is available."}</p>
              <SpecialRequestButton type="rental" />
            </div>
          ) : (
            <>
              <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {workers.map((x) => (
                  <li key={x.worker.id} className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-[#144358]">
                    <button type="button" onClick={() => setShown(x)} className="group relative block aspect-[4/5] w-full cursor-pointer overflow-hidden bg-slate-100 dark:bg-white/5" aria-label={isAr ? `تفاصيل ${nameOf(x.worker)}` : `Details of ${nameOf(x.worker)}`}>
                      <Image src={x.worker.personalPhotoUrl} alt={nameOf(x.worker)} fill sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw" unoptimized className="object-cover object-top" />
                      {x.worker.videoUrl && <span className="absolute bottom-3 start-3 rounded-lg bg-[#0a2c3d] px-2.5 py-1 text-xs font-bold text-white">{isAr ? "فيديو" : "Video"}</span>}
                    </button>
                    <div className="flex flex-1 flex-col p-4">
                      <div className="flex items-baseline justify-between gap-2">
                        <h2 dir="auto" className="min-w-0 truncate font-bold">
                          {nameOf(x.worker)}
                        </h2>
                        <span className="shrink-0 text-xs text-slate-500 dark:text-slate-400">{x.worker.referenceCode}</span>
                      </div>
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{kindOf(x.worker)}</p>
                      <p className="mt-1 mb-4 text-sm text-slate-600 dark:text-slate-300">
                        {[x.worker.age ? (isAr ? `${x.worker.age} سنة` : `${x.worker.age} years old`) : null, x.worker.experienceYears ? (isAr ? `خبرة ${yearsAr(x.worker.experienceYears)}` : `${x.worker.experienceYears} years of experience`) : null].filter(Boolean).join(" · ")}
                      </p>
                      <div className="mt-auto space-y-2">
                        <button type="button" onClick={() => setShown(x)} className="min-h-11 w-full cursor-pointer rounded-xl border border-slate-300 text-sm font-bold transition-colors hover:border-[#207281] hover:text-[#207281] dark:border-[#144358] dark:hover:text-teal-300">
                          {isAr ? "عرض السيرة" : "View CV"}
                        </button>
                        {actions(x)}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
              <SpecialRequestStrip type="rental" />
            </>
          )}
        </section>
      </main>

      {shown && (
        <SiteDialog title={nameOf(shown.worker)} description={`${kindOf(shown.worker)} · ${shown.worker.referenceCode}`} onClose={() => setShown(null)} wide>
          <div className="space-y-5">
            {shown.worker.videoUrl && <video src={shown.worker.videoUrl} controls playsInline preload="metadata" className="max-h-[60dvh] w-full rounded-xl bg-black" />}
            <div className="grid gap-5 sm:grid-cols-[14rem_1fr]">
              {/* The full-length picture when there is one: shown whole. */}
              <div className="relative mx-auto aspect-[3/4] w-56 overflow-hidden rounded-xl bg-slate-100 dark:bg-white/5">
                <Image src={shown.worker.standingPhotoUrl ?? shown.worker.personalPhotoUrl} alt={nameOf(shown.worker)} fill sizes="224px" unoptimized className={shown.worker.standingPhotoUrl ? "object-contain" : "object-cover object-top"} />
              </div>
              <div>
                <dl className="divide-y divide-slate-200 text-sm dark:divide-[#144358]">
                  {facts(shown, isAr).map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4 py-2.5">
                      <dt className="text-slate-600 dark:text-slate-300">{k}</dt>
                      <dd className="text-end font-bold">{v}</dd>
                    </div>
                  ))}
                </dl>
                {shown.skills.length > 0 && (
                  <>
                    <h3 className="mt-4 text-sm font-bold">{isAr ? "المهارات" : "Skills"}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{shown.skills.join(isAr ? "، " : ", ")}</p>
                  </>
                )}
                {shown.about && (
                  <>
                    <h3 className="mt-4 text-sm font-bold">{isAr ? "نبذة" : "About"}</h3>
                    <p dir="auto" className="mt-1 text-sm leading-relaxed whitespace-pre-line text-slate-600 dark:text-slate-300">
                      {shown.about}
                    </p>
                  </>
                )}
              </div>
            </div>
            {actions(shown)}
          </div>
        </SiteDialog>
      )}
      {asked && <RequestDialog type="rental" worker={{ code: asked.worker.referenceCode, name: nameOf(asked.worker), about: kindOf(asked.worker) }} onClose={() => setAsked(null)} />}

      <Footer />
      <FloatingContact />
    </div>
  );
}
