"use client";

import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { FloatingContact } from "@/components/floating-contact";
import { useTranslation } from "@/i18n/context";
import { useSystemSettings } from "@/context/settings-context";
import { WhatsAppIcon } from "@/components/ui/social-icons";
import {
  ShieldCheck,
  Lock,
  FileText,
  CheckCircle2,
  Eye,
  Server,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";

export function PrivacyView() {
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
              <ShieldCheck className="w-3.5 h-3.5 text-[#ffe082]" />
              <span>
                {locale === "en"
                  ? "Saudi Personal Data Protection Law (PDPL)"
                  : "نظام حماية البيانات الشخصية السعودي (PDPL)"}
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
              {locale === "en"
                ? "Privacy Policy & Information Confidentiality"
                : "سياسة الخصوصية وسرية المعلومات"}
            </h1>
            <p className="mt-4 text-sm sm:text-base text-white/85 leading-relaxed font-medium max-w-2xl mx-auto">
              {locale === "en"
                ? "Kafaa Recruitment Company (Musaned License 4027836) is committed to the highest security standards to safeguard customer data in compliance with Saudi regulations."
                : "تلتزم شركة كفاءة للإستقدام (ترخيص مساند 4027836) بأعلى معايير الأمان لحماية بيانات عملائنا وفق الأنظمة واللوائح المعتمدة في المملكة العربية السعودية."}
            </p>
          </div>
        </section>

        {/* Content Section */}
        <section className="py-12 sm:py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
            {/* Intro Card */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-2xl bg-[#f0f8f9] flex items-center justify-center text-[#207281]">
                  <Lock className="w-5 h-5" />
                </div>
                <h2 className="text-lg sm:text-xl font-black text-[#0a2c3d]">
                  {locale === "en"
                    ? "1. Introduction & Privacy Commitment"
                    : "1. مقدمة والتزامنا بالخصوصية"}
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {locale === "en"
                  ? "This policy describes how Kafaa Recruitment Company collects, uses, and protects personal data provided by clients through our website, official branches, or customer service channels. We are strictly committed to keeping this information confidential and using it solely for domestic labor recruitment and contract documentation through the official Musaned platform supervised by the Ministry of Human Resources and Social Development."
                  : "توضح هذه السياسة كيفية جمع واستخدام وحماية البيانات الشخصية التي يزودنا بها عملاؤنا الكرام عبر الموقع الإلكتروني لشركة كفاءة للإستقدام أو منصات التواصل أو فروعنا الرسمية. نحرص كل الحرص على سرية هذه البيانات واستخدامها حصراً لأغراض إتمام إجراءات استقدام العمالة المنزلية وتوثيق العقود عبر منصة مساند التابعة لوزارة الموارد البشرية والتنمية الاجتماعية."}
              </p>
            </div>

            {/* Collected Data */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-2xl bg-[#f0f8f9] flex items-center justify-center text-[#207281]">
                  <FileText className="w-5 h-5" />
                </div>
                <h2 className="text-lg sm:text-xl font-black text-[#0a2c3d]">
                  {locale === "en"
                    ? "2. Data We Collect"
                    : "2. البيانات التي نقوم بجمعها"}
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
                {locale === "en"
                  ? "When submitting a CV reservation request or consultation inquiry, we collect only the necessary data required by regulatory frameworks:"
                  : "عند تقديم طلب حجز سيرة ذاتية أو طلب استشارة، نقوم بجمع البيانات الضرورية فقط للنواحي النظامية:"}
              </p>
              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#207281] shrink-0 mt-0.5" />
                  <span>
                    {locale === "en" ? (
                      <>
                        <strong>Identity & Contact Details:</strong> Full name, Saudi mobile number (WhatsApp/Call), and city in Saudi Arabia.
                      </>
                    ) : (
                      <>
                        <strong>بيانات الهوية والتواصل:</strong> الاسم الكامل، رقم الجوال للتواصل والواتساب، والمدينة بالمملكة.
                      </>
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#207281] shrink-0 mt-0.5" />
                  <span>
                    {locale === "en" ? (
                      <>
                        <strong>Musaned Contracting Data:</strong> National ID / Iqama number, date of birth, and visa number (requested exclusively to execute the digital contract on Musaned).
                      </>
                    ) : (
                      <>
                        <strong>بيانات منصة مساند للتعاقد:</strong> رقم الهوية الوطنية / الإقامة وتاريخ الميلاد ورقم التأشيرة (تُطلب حصراً لتوثيق العقد الإلكتروني عبر منصة مساند).
                      </>
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#207281] shrink-0 mt-0.5" />
                  <span>
                    {locale === "en" ? (
                      <>
                        <strong>Recruitment Preferences:</strong> Requested profession, nationality, and candidate criteria.
                      </>
                    ) : (
                      <>
                        <strong>بيانات طلب الاستقدام:</strong> المهنة والجنسية المطلوبة والمواصفات المرغوبة في السيرة الذاتية.
                      </>
                    )}
                  </span>
                </li>
              </ul>
            </div>

            {/* Why Data is Used */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-2xl bg-[#f0f8f9] flex items-center justify-center text-[#207281]">
                  <Server className="w-5 h-5" />
                </div>
                <h2 className="text-lg sm:text-xl font-black text-[#0a2c3d]">
                  {locale === "en"
                    ? "3. Purposes of Data Processing"
                    : "3. أغراض استخدام البيانات"}
                </h2>
              </div>
              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    {locale === "en"
                      ? "Processing worker CV reservation requests and validating candidate criteria."
                      : "معالجة طلب حجز السيرة الذاتية والتأكد من مطابقتها لاشتراطات العميل."}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    {locale === "en"
                      ? "Documenting the official unified contract through Musaned and issuing visa/flight notifications."
                      : "توثيق العقد الحكومي الموحد عبر منصة مساند وإصدار إشعارات التأشيرة والرحلة."}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    {locale === "en"
                      ? "Sending recruitment timeline milestones, medical exam updates, and Saudi airport arrival schedules."
                      : "إرسال تحديثات حالة مسار الاستقدام والفحص الطبي ومواعيد وصول مطارات المملكة."}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    {locale === "en"
                      ? "Providing post-arrival customer support and managing the official 90-day guarantee."
                      : "تقديم خدمات الدعم الفني واستشارات ما بعد الوصول وضمان الـ 90 يوماً."}
                  </span>
                </li>
              </ul>
            </div>

            {/* Sharing and Security */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-2xl bg-[#f0f8f9] flex items-center justify-center text-[#207281]">
                  <Eye className="w-5 h-5" />
                </div>
                <h2 className="text-lg sm:text-xl font-black text-[#0a2c3d]">
                  {locale === "en"
                    ? "4. Data Sharing & Security"
                    : "4. مشاركة وحماية البيانات"}
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-3">
                {locale === "en"
                  ? "We never sell, rent, or share personal data with any third party for marketing purposes. Data is shared exclusively with:"
                  : "نلتزم بعدم بيع أو تأجير أو مشاركة أي بيانات شخصية لأي طرف ثالث لأغراض تسويقية. تتم مشاركة البيانات فقط مع:"}
              </p>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                <li>
                  {locale === "en" ? (
                    <>
                      • <strong>Musaned Platform / Ministry of Human Resources:</strong> To complete legal integration and issue the electronic contract.
                    </>
                  ) : (
                    <>
                      • <strong>منصة مساند / وزارة الموارد البشرية:</strong> لإتمام الربط النظامي وإصدار العقد الإلكتروني.
                    </>
                  )}
                </li>
                <li>
                  {locale === "en" ? (
                    <>
                      • <strong>Accredited Overseas Agencies in Sending Countries:</strong> Exclusively for worker medical clearance and embassy visa processing.
                    </>
                  ) : (
                    <>
                      • <strong>الوكالة الخارجية المعتمدة في دولة الإرسال:</strong> لإتمام إجراءات فحص وتأشيرة العاملة حصراً.
                    </>
                  )}
                </li>
              </ul>
            </div>

            {/* Contact */}
            <div className="bg-gradient-to-r from-[#0a2c3d] via-[#103d52] to-[#207281] text-white rounded-3xl p-6 sm:p-8 text-center">
              <h3 className="text-lg sm:text-xl font-black mb-2">
                {locale === "en"
                  ? "Have questions regarding our Privacy Policy?"
                  : "هل لديك أي استفسار حول سياسة الخصوصية؟"}
              </h3>
              <p className="text-xs sm:text-sm text-white/85 mb-5 max-w-lg mx-auto">
                {locale === "en"
                  ? "Our customer service team is ready to answer all your inquiries via phone or official WhatsApp."
                  : "فريق خدمة العملاء جاهز للإجابة على جميع استفساراتكم عبر الهاتف الموحد أو الواتساب الرسمي."}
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
                      ? `WhatsApp Support: ${whatsappDisplay}`
                      : `تواصل عبر الواتساب: ${whatsappDisplay}`}
                  </span>
                </a>
                <Link
                  href="/contact"
                  className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition border border-white/20"
                >
                  {locale === "en" ? "Contact Us" : "صفحة التواصل"}
                </Link>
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
