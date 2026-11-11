"use client";

import React from "react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { FloatingContact } from "@/components/floating-contact";
import { useTranslation } from "@/i18n/context";
import { useSystemSettings } from "@/context/settings-context";
import { WhatsAppIcon } from "@/components/ui/social-icons";
import {
  ShieldCheck,
  Scale,
  FileCheck2,
  Clock,
  RotateCcw,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";

export function TermsView() {
  const { locale, direction } = useTranslation();
  const { getWhatsAppUrl, whatsappDisplay } = useSystemSettings();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  return (
    <div
      className="min-h-screen flex flex-col bg-[#f8fafb] text-[#212529]"
      dir={direction}
    >
      <Navbar />

      <main className="flex-1">
        {/* Hero Banner */}
        <section className="relative pt-28 sm:pt-36 pb-16 bg-gradient-to-b from-[#0a2c3d] via-[#103d52] to-[#207281] text-white overflow-hidden">
          <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-[#cca04c]/10 blur-3xl pointer-events-none" />
          <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-1 text-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-[#ffe082] text-xs font-mono font-bold mb-4 backdrop-blur-md">
              <Scale className="w-3.5 h-3.5 text-[#ffe082]" />
              <span>
                {locale === "en"
                  ? "Approved Contracts via Musaned Government Platform"
                  : "عقود معتمدة عبر منصة مساند الحكومية"}
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
              {locale === "en"
                ? "Terms of Service & Operational Policies"
                : "الشروط والأحكام وسياسات الخدمة"}
            </h1>
            <p className="mt-4 text-sm sm:text-base text-white/85 leading-relaxed font-medium max-w-2xl mx-auto">
              {locale === "en"
                ? "These terms govern the contractual relationship for domestic worker recruitment services provided by Kafaa Recruitment Company in strict accordance with the regulations of the Ministry of Human Resources and Social Development and the Musaned platform."
                : "تنظم هذه الشروط العلاقة التعاقدية لخدمات استقدام العمالة المنزلية المقدمة من شركة كفاءة للإستقدام طبقاً للائحة وزارة الموارد البشرية والتنمية الاجتماعية ومنصة مساند."}
            </p>
          </div>
        </section>

        {/* Content Section */}
        <section className="py-12 sm:py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
            {/* Term 1 */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-2xl bg-[#f0f8f9] flex items-center justify-center text-[#207281]">
                  <FileCheck2 className="w-5 h-5" />
                </div>
                <h2 className="text-lg sm:text-xl font-black text-[#0a2c3d]">
                  {locale === "en"
                    ? "1. CV Reservation & Digital Contracting"
                    : "1. أحكام الحجز والتعاقد الإلكتروني"}
                </h2>
              </div>
              <ul className="space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <li>
                  {locale === "en"
                    ? "• CV reservation through the website is held for a temporary 24-hour period to allow the client to finalize visa issuance and complete contract signing on Musaned."
                    : "• يتم حجز السيرة الذاتية عبر الموقع لمدة 24 ساعة مؤقتة لتمكين العميل من إتمام إجراءات التأشيرة وتوثيق العقد عبر منصة مساند."}
                </li>
                <li>
                  {locale === "en"
                    ? "• The contract is considered legally binding and executed once verified and paid into the secure Musaned governmental escrow account."
                    : "• يعتبر التعاقد نهائياً ونافذاً بمجرد توثيقه وسداد الرسوم الرسمية في الحساب المالي الآمن لمنصة مساند الحكومية."}
                </li>
                <li>
                  {locale === "en"
                    ? "• The client undertakes to provide true, accurate, and matching information consistent with the official visa issued by Musaned."
                    : "• يلتزم العميل بتقديم البيانات الصحيحة والمطابقة لبيانات التأشيرة الصادرة من مساند."}
                </li>
              </ul>
            </div>

            {/* Term 2: Guarantee */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-2xl bg-[#f0f8f9] flex items-center justify-center text-[#207281]">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h2 className="text-lg sm:text-xl font-black text-[#0a2c3d]">
                  {locale === "en"
                    ? "2. Official 90-Day Guarantee (via Musaned)"
                    : "2. ضمان الـ 90 يوماً النظامي (عبر مساند)"}
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-3">
                {locale === "en"
                  ? "Kafaa Recruitment Company guarantees domestic workers for a statutory period of 90 days commencing from the worker's official handover date in the Kingdom, covering the following cases:"
                  : "تضمن شركة كفاءة للإستقدام العاملة المنزلية لمدة 90 يوماً تبدأ من تاريخ استلام العاملة في المملكة، ويشمل الضمان الحالات النظامية التالية:"}
              </p>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                <li>
                  {locale === "en" ? (
                    <>
                      • <strong>Refusal to Work:</strong> If the worker refuses to perform domestic duties without lawful justification attributable to the employer.
                    </>
                  ) : (
                    <>
                      • <strong>رفض العمل أو الامتناع:</strong> في حال رفضت العاملة أداء العمل دون سبب قانوني صادر من صاحب العمل.
                    </>
                  )}
                </li>
                <li>
                  {locale === "en" ? (
                    <>
                      • <strong>Medical Unfitness:</strong> Discovery of contagious disease or failure of mandatory in-Kingdom health screening.
                    </>
                  ) : (
                    <>
                      • <strong>عدم اللياقة الطبية:</strong> ظهور أي مرض معدٍ أو عدم اجتياز الفحص الطبي الإلزامي داخل المملكة.
                    </>
                  )}
                </li>
                <li>
                  {locale === "en" ? (
                    <>
                      • <strong>Pregnancy or Runaway:</strong> Verified pregnancy prior to arrival or unexcused departure during the certified warranty period.
                    </>
                  ) : (
                    <>
                      • <strong>الحمل أو الهروب:</strong> في حال ثبوت الحمل قبل الوصول أو الهروب خلال فترة الضمان المعتمدة.
                    </>
                  )}
                </li>
                <li>
                  {locale === "en" ? (
                    <>
                      • Replacement or financial refund is processed in full compliance with the terms established in the official Musaned platform regulations.
                    </>
                  ) : (
                    <>
                      • يتم الاستبدال أو استرداد التكلفة وفق الشروط والضوابط المنصوص عليها بلائحة مساند الرسمية.
                    </>
                  )}
                </li>
              </ul>
            </div>

            {/* Term 3: Durations */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-2xl bg-[#f0f8f9] flex items-center justify-center text-[#207281]">
                  <Clock className="w-5 h-5" />
                </div>
                <h2 className="text-lg sm:text-xl font-black text-[#0a2c3d]">
                  {locale === "en"
                    ? "3. Recruitment Durations & Arrival Timelines"
                    : "3. مدد الاستقدام ومواعيد الوصول"}
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {locale === "en"
                  ? "Statutory recruitment durations are determined based on the sending country and Musaned platform procedures (typically between 30 to 60 days maximum depending on nationality). Clients are automatically notified at each milestone (foreign agency power of attorney, medical examination overseas, embassy visa stamping, airline flight booking, and airport arrival)."
                  : "تحدد مدة الاستقدام الرسمية وفق بلد الاستقدام وإجراءات منصة مساند (عادة بين 30 إلى 60 يوماً كحد أقصى حسب الدولة). يتم إشعار العميل آلياً بمراحل سير المعاملة (إصدار الوكالة، الفحص الطبي بالخارج، التفييز بالسفارة، حجز تذكرة الطيران وموعد الهبوط)."}
              </p>
            </div>

            {/* Term 4: Refund */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-2xl bg-[#f0f8f9] flex items-center justify-center text-[#207281]">
                  <RotateCcw className="w-5 h-5" />
                </div>
                <h2 className="text-lg sm:text-xl font-black text-[#0a2c3d]">
                  {locale === "en"
                    ? "4. Cancellation & Refund Policy"
                    : "4. سياسة الإلغاء والاسترداد المالي"}
                </h2>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                <li>
                  {locale === "en"
                    ? "• In case the client cancels the contract prior to visa stamping abroad, the fee is refunded directly through the Musaned digital banking wallet in accordance with the ministry's approved refund schedule."
                    : "• في حال رغبة العميل بإلغاء العقد قبل التفييز، يتم استرداد المبلغ مباشرة عبر محفظة مساند البنكية وفق جدول الاسترداد المعتمد بالوزارة."}
                </li>
                <li>
                  {locale === "en"
                    ? "• If recruitment exceeds the regulatory time limit without lawful justification, the client has the full right to cancel the contract and receive a full refund as per Musaned regulations."
                    : "• في حال تأخر الاستقدام عن المدة النظامية دون مبرر نظامي، يحق للعميل فسخ العقد واسترداد كامل الرسوم وفق اشتراطات مساند."}
                </li>
              </ul>
            </div>

            {/* CTA Help */}
            <div className="bg-gradient-to-r from-[#0a2c3d] via-[#103d52] to-[#207281] text-white rounded-3xl p-6 sm:p-8 text-center">
              <h3 className="text-lg sm:text-xl font-black mb-2">
                {locale === "en"
                  ? "Need Contractual or Legal Guidance?"
                  : "للمساعدة والاستفسارات القانونية والتعاقدية"}
              </h3>
              <p className="text-xs sm:text-sm text-white/85 mb-5 max-w-lg mx-auto">
                {locale === "en"
                  ? "Kafaa consultants are happy to assist and explain contract clauses, employer rights, and worker protections."
                  : "يسعد مستشارو كفاءة بخدمتكم وتوضيح كافة بنود التعاقد وحقوق صاحب العمل والعاملة."}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <a
                  href={getWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded-xl bg-[#25D366] text-white text-xs font-bold transition shadow-xs hover:scale-105 active:scale-95 inline-flex items-center gap-2"
                >
                  <WhatsAppIcon className="w-4 h-4 fill-white" />
                  <span>
                    {locale === "en"
                      ? `Contract Consultant WhatsApp: ${whatsappDisplay}`
                      : `واتساب المستشار المالي والتعاقدي: ${whatsappDisplay}`}
                  </span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <FloatingContact />
    </div>
  );
}
