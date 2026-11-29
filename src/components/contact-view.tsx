"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { FloatingContact } from "@/components/floating-contact";
import { HomeCustomerService } from "@/components/home-customer-service";
import { useTranslation } from "@/i18n/context";
import { useSystemSettings } from "@/context/settings-context";
import {
  Phone,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  Building2,
  Mail,
  User,
  HelpCircle,
  ChevronDown,
  Sparkles,
  ArrowLeft,
  ArrowRight,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/social-icons";
import { PhoneInputWithCountry, validatePhoneNumber } from "@/components/ui/phone-input-with-country";
import { HomeReviews } from "./home-reviews";
import { submitCampaignLeadAction } from "@/lib/actions/campaign-leads";
import { trackLeadConversion } from "@/lib/tracking/pixel-events";

export function ContactView() {
  const { t, locale, direction } = useTranslation();
  const {
    getWhatsAppUrl,
    whatsappDisplay,
    contactPhone,
    contactEmail,
    officeAddress,
  } = useSystemSettings();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const [submitted, setSubmitted] = useState(false);
  const [trackingCode, setTrackingCode] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [loading, setLoading] = useState(false);
  const [subject, setSubject] = useState(
    locale === "en" ? "New Recruitment Request" : "طلب استقدام جديد",
  );
  const [contactMethod, setContactMethod] = useState<"whatsapp" | "phone">(
    "whatsapp",
  );
  const [name, setName] = useState("");
  const [callingCode, setCallingCode] = useState("+966");
  const [phone, setPhone] = useState("");
  const [fullPhone, setFullPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [message, setMessage] = useState("");
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const validatePhone = (val: string, code: string = callingCode) => {
    return validatePhoneNumber(val, code, locale);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");
    const trimmedName = name.trim();
    if (trimmedName.length < 3) {
      setSubmitError(
        locale === "en"
          ? "Please enter your full name (at least 3 characters)."
          : "يرجى كتابة الاسم الكامل (3 أحرف على الأقل).",
      );
      return;
    }

    const err = validatePhone(phone, callingCode);
    if (err) {
      setPhoneError(err);
      return;
    }
    setPhoneError("");
    setLoading(true);

    const submissionPhone = fullPhone || `${callingCode}${phone.startsWith("0") ? phone.slice(1) : phone}`;

    try {
      const res = await submitCampaignLeadAction({
        fullName: trimmedName,
        phone: submissionPhone,
        notes: `[الموضوع: ${subject}] [وسيلة التواصل: ${
          contactMethod === "whatsapp" ? "واتساب" : "اتصال هاتفي"
        }] ${message.trim()}`,
        campaignSlug: "contact-page",
      });
      if (!res?.success) {
        setSubmitError(
          res?.error ||
            (locale === "en"
              ? "Unable to send your inquiry right now. Please try again."
              : "تعذر إرسال الاستفسار حالياً، يرجى التأكد من البيانات والمحاولة مجدداً."),
        );
        return;
      }
      setTrackingCode(res.trackingCode || "");
      setSubmitted(true);
      trackLeadConversion({
        name: trimmedName,
        phone: submissionPhone,
        source: "contact_page_form",
      });
    } catch {
      setSubmitError(
        locale === "en"
          ? "A connection error occurred while sending your inquiry. Please try again."
          : "حدث خطأ في الاتصال أثناء إرسال الاستفسار. يرجى المحاولة مرة أخرى.",
      );
    } finally {
      setLoading(false);
    }
  };

  const FAQS = [
    {
      qAr: "هل يلزم حجز موعد مسبق لزيارة مقر كفاءة في عنيزة؟",
      qEn: "Do I need an appointment before visiting the Unaizah office?",
      aAr: "لا يلزم حجز موعد مسبق، يسرنا استقبالكم مباشرة طيلة أيام العمل من السبت إلى الخميس (9:00 ص - 1:00 م | 4:00 م - 9:00 م). كما يمكنكم التواصل هاتفياً أو عبر واتساب في أي وقت.",
      aEn: "No prior appointment is necessary. We are delighted to welcome you Saturday through Thursday (9:00 AM - 1:00 PM | 4:00 PM - 9:00 PM). You can also contact us via phone or WhatsApp anytime.",
    },
    {
      qAr: "هل يمكنني إتمام كافة إجراءات التعاقد إلكترونياً دون زيارة المقر؟",
      qEn: "Can I complete the entire recruitment process online without visiting?",
      aAr: "نعم بالتأكيد! 100% من الإجراءات يمكن إنجازها رقمياً عبر منصة مساند الرسمية، بدءاً من اختيار السيرة الذاتية حتى توثيق العقد وسداد الرسوم ومتابعة التأشيرة.",
      aEn: "Absolutely! 100% of the contracting process can be completed digitally via the official Musaned platform, from candidate selection to contract verification and visa issuance.",
    },
    {
      qAr: "ما هي أرقام وقنوات التواصل الرسمية المعتمدة لشركة كفاءة؟",
      qEn: "What are the official communication channels for Kafaa Recruitment Company?",
      aAr: `الهاتف الموحد: ${contactPhone} | واتساب المبيعات: ${whatsappDisplay} | البريد الإلكتروني: ${contactEmail} | المقر: ${officeAddress}.`,
      aEn: `Landline: ${contactPhone} | Sales WhatsApp: ${whatsappDisplay} | Email: ${contactEmail} | Headquarters: ${officeAddress}.`,
    },
  ];

  return (
    <div
      className="min-h-screen flex flex-col bg-background text-foreground font-sans selection:bg-[#207281]/20 selection:text-[#207281]"
      dir={direction}
    >
      {/* 1. Navbar */}
      <Navbar />

      <main className="flex-1">
        {/* 2. Majestic Hero Header */}
        <section className="bg-gradient-to-b from-[#071f2b] via-[#0a2c3d] to-[#164e63] text-white pt-28 sm:pt-36 pb-16 sm:pb-22 relative overflow-hidden">
          {/* Subtle Glowing Radial Mesh */}
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#207281]/30 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-[#25D366]/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute inset-0 bg-[radial-gradient(#ffffff15_1px,transparent_1px)] [background-size:28px_28px] opacity-35 pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            {/* Breadcrumb Chip */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 text-white/90 text-xs font-mono mb-5 backdrop-blur-md border border-white/15 shadow-inner">
              <Link href="/" className="hover:text-teal-300 transition-colors">
                {t.nav.home}
              </Link>
              <span className="text-white/40">/</span>
              <span className="text-teal-300 font-bold">{t.nav.contact}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight max-w-3xl mx-auto">
              {locale === "en" ? (
                <>
                  Connect with{" "}
                  <span className="text-teal-300">Kafaa Recruitment</span>
                </>
              ) : (
                <>
                  تواصل مع مكتب{" "}
                  <span className="text-teal-300">كفاءة للإستقدام</span>
                </>
              )}
            </h1>

            <p className="mt-4 max-w-xl mx-auto text-sm sm:text-base text-white/85 leading-relaxed font-medium">
              {locale === "en"
                ? "Our specialized recruitment consultants are delighted to answer your inquiries, advise on available nationalities, and assist your contract on Musaned."
                : "يسعدنا ويشرفنا تواصلك معنا للإجابة على كافة استفساراتك، وتقديم استشارة مجانية حول باقات العمالة المتاحة ومتابعة عقدك عبر مساند."}
            </p>

            {/* Live Availability Status Badge */}
            <div className="mt-6 inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/15 border border-white/20 backdrop-blur-md text-xs font-bold text-white shadow-xs">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <span>
                {locale === "en"
                  ? "Support Team Online & Ready for Instant Inquiries"
                  : "فريق خدمة العملاء متاح الآن للرد السريع والمساعدة"}
              </span>
            </div>
          </div>
        </section>

        {/* 3. Direct Contact Channels Highway (3 High-Impact Cards) */}
        <section className="py-12 bg-[#f8fafb] dark:bg-[#061822] border-b border-[#e8edf0] dark:border-[#144358]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Card 1: Fast WhatsApp */}
              <div className="bg-white dark:bg-[#0b2535] border border-slate-200/90 dark:border-[#144358] hover:border-[#25D366] rounded-3xl p-7 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
                <div>
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <div className="w-13 h-13 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-[#25D366] flex items-center justify-center shadow-2xs group-hover:scale-110 transition-transform">
                      <WhatsAppIcon className="w-7 h-7 text-[#25D366]" />
                    </div>
                    <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/60 dark:border-emerald-700/40 px-2.5 py-1 rounded-full">
                      {locale === "en" ? "Instant Chat" : "استجابة فورية"}
                    </span>
                  </div>

                  <h3 className="text-base font-extrabold text-[#0a2c3d] dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                    {locale === "en"
                      ? "Sales & Support WhatsApp"
                      : "واتساب المبيعات والاستشارات"}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-300 mt-1.5 leading-relaxed">
                    {locale === "en"
                      ? "Direct chat with our recruitment team for fast inquiries and available CVs."
                      : "محادثة فورية مع المستشارين للاستفسار عن الباقات وحجز السير الذاتية."}
                  </p>

                  <div
                    className="mt-4 font-mono text-xl font-black text-[#0a2c3d] dark:text-white"
                    dir="ltr"
                  >
                    {whatsappDisplay}
                  </div>
                </div>

                <a
                  href={getWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 w-full min-h-[44px] py-3.5 px-4 bg-[#15803d] hover:bg-[#166534] text-white rounded-2xl text-xs font-black transition-all flex items-center justify-center gap-2 shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-95"
                >
                  <WhatsAppIcon className="w-4 h-4 fill-white" />
                  <span>
                    {locale === "en"
                      ? "Chat on WhatsApp Now"
                      : "تحدث معنا واتساب الآن"}
                  </span>
                </a>
              </div>

              {/* Card 2: Unified Free Landline */}
              <div className="bg-white dark:bg-[#0b2535] border border-slate-200/90 dark:border-[#144358] hover:border-[#207281] rounded-3xl p-7 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
                <div>
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <div className="w-13 h-13 rounded-2xl bg-[#f0f8f9] dark:bg-[#071f2d] text-[#207281] dark:text-teal-300 flex items-center justify-center shadow-2xs group-hover:scale-110 transition-transform">
                      <Phone className="w-6 h-6 text-[#207281] dark:text-teal-300" />
                    </div>
                    <span className="text-[10px] font-bold text-[#207281] dark:text-teal-300 bg-[#f0f8f9] dark:bg-[#071f2d] border border-[#207281]/20 dark:border-teal-700/40 px-2.5 py-1 rounded-full">
                      {locale === "en" ? "Toll Free" : "اتصال مباشر"}
                    </span>
                  </div>

                  <h3 className="text-base font-extrabold text-[#0a2c3d] dark:text-white group-hover:text-[#207281] dark:group-hover:text-teal-300 transition-colors">
                    {locale === "en"
                      ? "Unified Landline Phone"
                      : "الهاتف الموحد للمكتب"}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-300 mt-1.5 leading-relaxed">
                    {locale === "en"
                      ? "Sat - Thu: 9:00 AM - 1:00 PM | 4:00 PM - 9:00 PM"
                      : "السبت - الخميس: 9:00 ص - 1:00 م | 4:00 م - 9:00 م"}
                  </p>

                  <div
                    className="mt-4 font-mono text-xl font-black text-[#0a2c3d] dark:text-white"
                    dir="ltr"
                  >
                    {contactPhone}
                  </div>
                </div>

                <a
                  href={`tel:${contactPhone.replace(/\s+/g, "")}`}
                  className="mt-6 w-full py-3.5 px-4 bg-[#207281] hover:bg-[#165662] text-white rounded-2xl text-xs font-black transition-all flex items-center justify-center gap-2 shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-95"
                >
                  <Phone className="w-4 h-4" />
                  <span>
                    {locale === "en"
                      ? "Call Directly Now"
                      : "اتصال هاتفي مباشر"}
                  </span>
                </a>
              </div>

              {/* Card 3: Headquarters Visit */}
              <div className="bg-white dark:bg-[#0b2535] border border-slate-200/90 dark:border-[#144358] hover:border-[#207281] rounded-3xl p-7 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
                <div>
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <div className="w-13 h-13 rounded-2xl bg-[#eff7f8] dark:bg-[#071f2d] text-[#207281] dark:text-teal-300 flex items-center justify-center shadow-2xs group-hover:scale-110 transition-transform">
                      <MapPin className="w-6 h-6 text-[#207281] dark:text-teal-300" />
                    </div>
                    <span className="text-[10px] font-bold text-[#207281] dark:text-teal-300 bg-[#eff7f8] dark:bg-[#071f2d] border border-[#207281]/20 dark:border-teal-700/40 px-2.5 py-1 rounded-full">
                      {locale === "en" ? "Main Office" : "المقر الرئيسي"}
                    </span>
                  </div>

                  <h3 className="text-base font-extrabold text-[#0a2c3d] dark:text-white group-hover:text-[#207281] dark:group-hover:text-teal-300 transition-colors">
                    {locale === "en"
                      ? "Company Headquarters"
                      : "مقر الشركة بعنيزة"}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-300 mt-1.5 leading-relaxed">
                    {officeAddress}
                  </p>

                  <div className="mt-4 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-[#207281] dark:text-teal-300" />
                    <span>
                      {locale === "en"
                        ? "Easy access & parking available"
                        : "موقع حيوي ومواقف متوفرة للعملاء"}
                    </span>
                  </div>
                </div>

                <a
                  href="https://maps.google.com/?q=مكتب+كفاءة+للاستقدام+عنيزة"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 w-full py-3.5 px-4 bg-white dark:bg-[#071f2d] hover:bg-slate-50 dark:hover:bg-[#0f2f42] text-[#0a2c3d] dark:text-white hover:text-[#207281] dark:hover:text-teal-300 border border-slate-200 dark:border-[#144358] rounded-2xl text-xs font-black transition-all flex items-center justify-center gap-2 shadow-2xs hover:scale-[1.02] active:scale-95"
                >
                  <MapPin className="w-4 h-4 text-[#207281] dark:text-teal-300" />
                  <span>
                    {locale === "en"
                      ? "Open in Google Maps"
                      : "فتح الموقع في خرائط Google"}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                </a>
              </div>
            </div>
          </div>
        </section>
        {/* 8. Google 4.9 Reviews & Testimonials (Perspective Zoom Reveal) */}
        <div>
          <HomeReviews />
        </div>
        {/* 4. Split Section: Smart Inquiry Form + HQ Details & Google Maps */}
        <section className="py-16 sm:py-24 bg-white dark:bg-[#061822] border-b border-[#e8edf0] dark:border-[#144358]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
              {/* Left Column: Smart Interactive Form (6 cols) */}
              <div className="lg:col-span-6 bg-[#f8fafb] dark:bg-[#0b2535] border border-slate-200/90 dark:border-[#144358] rounded-3xl p-7 sm:p-10 flex flex-col justify-between shadow-xs">
                <div>
                  <div className="flex items-center justify-between gap-4 mb-2">
                    <h2 className="text-2xl font-black text-[#0a2c3d] dark:text-white tracking-tight">
                      {locale === "en"
                        ? "Send an Inquiry or Request"
                        : "أرسل استفسارك أو طلبك"}
                    </h2>
                    <span className="text-[11px] font-bold text-[#207281] dark:text-teal-300 bg-[#f0f8f9] dark:bg-[#071f2d] px-2.5 py-1 rounded-full border border-[#207281]/20 dark:border-teal-700/40">
                      {locale === "en" ? "Fast Response" : "رد خلال 15 دقيقة"}
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-300 mb-6 leading-relaxed">
                    {locale === "en"
                      ? "Complete the form below and our recruitment consultant will promptly reach out to you."
                      : "املأ البيانات أدناه وسيقوم مستشار الاستقدام بالتواصل معك وتقديم كافة التفاصيل المطلوبة."}
                  </p>

                  {submitted ? (
                    <div className="py-14 text-center space-y-4 bg-white dark:bg-[#071f2d] rounded-3xl p-8 border border-slate-200 dark:border-[#144358] shadow-sm animate-in fade-in duration-300">
                      <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-inner">
                        <CheckCircle2 className="w-8 h-8 text-emerald-700 dark:text-emerald-400" />
                      </div>
                      <h3 className="font-extrabold text-xl text-[#0a2c3d] dark:text-white">
                        {locale === "en"
                          ? "Inquiry Received Successfully!"
                          : "تم استلام استفسارك بنجاح!"}
                      </h3>
                      {trackingCode && (
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-[#0b2535] border border-emerald-200 dark:border-emerald-700 text-xs font-mono font-bold text-emerald-800 dark:text-emerald-300">
                          <span>{locale === "en" ? "Reference:" : "رقم المتابعة:"}</span>
                          <span dir="ltr">{trackingCode}</span>
                        </div>
                      )}
                      <p className="text-xs text-slate-600 dark:text-slate-300 max-w-sm mx-auto leading-relaxed">
                        {locale === "en"
                          ? "Thank you for reaching out. Our customer service representative will contact you via WhatsApp or phone shortly."
                          : "شكراً لثقتك بشركة كفاءة. سيقوم مستشار خدمة العملاء بالتواصل معك قريباً عبر وسيلة الاتصال المفضلة لديك."}
                      </p>

                      <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setSubmitted(false);
                            setTrackingCode("");
                            setSubmitError("");
                            setName("");
                            setPhone("");
                            setFullPhone("");
                            setPhoneError("");
                            setMessage("");
                          }}
                          className="min-h-[44px] px-6 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-[#0b2535] dark:hover:bg-[#144358] text-slate-800 dark:text-slate-200 text-xs font-bold transition-all cursor-pointer"
                        >
                          {locale === "en"
                            ? "Send Another Message"
                            : "إرسال طلب جديد"}
                        </button>

                        <a
                          href={getWhatsAppUrl()}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#15803d] hover:bg-[#166534] text-white text-xs font-bold transition-all flex items-center justify-center gap-2"
                        >
                          <WhatsAppIcon className="w-4 h-4 fill-white" />
                          <span>
                            {locale === "en"
                              ? "Chat on WhatsApp Now"
                              : "تحدث معنا واتساب الآن"}
                          </span>
                        </a>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                      {/* Topic Category Selection */}
                      <div>
                        <span className="block text-xs font-bold text-[#0a2c3d] dark:text-slate-200 mb-1.5">
                          {locale === "en"
                            ? "Inquiry Topic"
                            : "نوع الاستفسار أو الطلب"}
                        </span>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          {[
                            locale === "en"
                              ? "New Recruitment Request"
                              : "طلب استقدام جديد",
                            locale === "en"
                              ? "Prices & Packages"
                              : "الأسعار والباقات المتاحة",
                            locale === "en"
                              ? "Track Existing Contract"
                              : "متابعة عقد استقدام حالي",
                            locale === "en"
                              ? "Customer Care / Feedback"
                              : "خدمة العملاء واقتراحات",
                          ].map((item) => (
                            <button
                              key={item}
                              type="button"
                              onClick={() => setSubject(item)}
                              aria-pressed={subject === item}
                              className={`min-h-[44px] py-2 px-3 text-xs font-bold rounded-xl border transition-all cursor-pointer text-center truncate ${
                                subject === item
                                  ? "bg-[#207281] text-white border-[#207281] shadow-2xs"
                                  : "bg-white dark:bg-[#071f2d] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#144358] hover:bg-slate-50 dark:hover:bg-[#0f2f42]"
                              }`}
                            >
                              {item}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Full Name */}
                      <div>
                        <label htmlFor="contact-page-name" className="block text-xs font-bold text-[#0a2c3d] dark:text-slate-200 mb-1.5">
                          {locale === "en" ? "Full Name *" : "الاسم الكامل *"}
                        </label>
                        <div className="relative">
                          <input
                            id="contact-page-name"
                            type="text"
                            required
                            value={name}
                            onChange={(e) => {
                              setName(e.target.value);
                              if (submitError) setSubmitError("");
                            }}
                            placeholder={
                              locale === "en"
                                ? "e.g. Abdullah Al-Mansoor"
                                : "مثال: عبد الله المنصور"
                            }
                            className="w-full min-h-[44px] bg-white dark:bg-[#071f2d] border border-slate-200 dark:border-[#144358] rounded-xl px-4 py-2.5 text-xs text-[#0a2c3d] dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:border-[#207281] dark:focus:border-teal-400 focus:ring-2 focus:ring-[#207281]/15 focus:outline-hidden"
                          />
                        </div>
                      </div>

                      {/* Phone Number with Country Dial Code */}
                      <div>
                        <label htmlFor="contact-page-phone" className="block text-xs font-bold text-[#0a2c3d] dark:text-slate-200 mb-1.5">
                          {locale === "en"
                            ? "Phone Number (WhatsApp) *"
                            : "رقم الجوال (مع الواتساب) *"}
                        </label>
                        <PhoneInputWithCountry
                          id="contact-page-phone"
                          value={phone}
                          onChange={(localVal, fullIntl, code) => {
                            setPhone(localVal);
                            setFullPhone(fullIntl);
                            setCallingCode(code);
                            if (submitError) setSubmitError("");
                            if (phoneError) {
                              setPhoneError(validatePhone(localVal, code));
                            }
                          }}
                          onBlur={() => setPhoneError(validatePhone(phone, callingCode))}
                          defaultCallingCode={callingCode}
                          error={phoneError}
                          locale={locale}
                          required
                        />
                      </div>

                      {/* Contact Method Preference */}
                      <div>
                        <span className="block text-xs font-bold text-[#0a2c3d] dark:text-slate-200 mb-1.5">
                          {locale === "en"
                            ? "Preferred Contact Method"
                            : "وسيلة التواصل المفضلة"}
                        </span>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <button
                            type="button"
                            onClick={() => setContactMethod("whatsapp")}
                            aria-pressed={contactMethod === "whatsapp"}
                            className={`min-h-[44px] py-2 px-3 rounded-xl border flex items-center justify-center gap-2 font-bold transition-all cursor-pointer ${
                              contactMethod === "whatsapp"
                                ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-400 dark:border-emerald-700/50 shadow-2xs"
                                : "bg-white dark:bg-[#071f2d] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#144358] hover:bg-slate-50 dark:hover:bg-[#0f2f42]"
                            }`}
                          >
                            <WhatsAppIcon className="w-3.5 h-3.5 text-[#15803d] dark:text-emerald-400" />
                            <span>
                              {locale === "en"
                                ? "WhatsApp (Recommended)"
                                : "واتساب (المفضل)"}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setContactMethod("phone")}
                            aria-pressed={contactMethod === "phone"}
                            className={`min-h-[44px] py-2 px-3 rounded-xl border flex items-center justify-center gap-2 font-bold transition-all cursor-pointer ${
                              contactMethod === "phone"
                                ? "bg-[#f0f8f9] dark:bg-teal-950/40 text-[#207281] dark:text-teal-300 border-[#207281]/40 dark:border-teal-700/50 shadow-2xs"
                                : "bg-white dark:bg-[#071f2d] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#144358] hover:bg-slate-50 dark:hover:bg-[#0f2f42]"
                            }`}
                          >
                            <Phone className="w-3.5 h-3.5 text-[#207281] dark:text-teal-300" />
                            <span>
                              {locale === "en"
                                ? "Direct Phone Call"
                                : "اتصال هاتفي"}
                            </span>
                          </button>
                        </div>
                      </div>

                      {/* Message Content */}
                      <div>
                        <label htmlFor="contact-page-message" className="block text-xs font-bold text-[#0a2c3d] dark:text-slate-200 mb-1.5">
                          {locale === "en"
                            ? "Your Inquiry Details *"
                            : "تفاصيل الاستفسار أو الملاحظة *"}
                        </label>
                        <textarea
                          id="contact-page-message"
                          rows={4}
                          required
                          value={message}
                          onChange={(e) => {
                            setMessage(e.target.value);
                            if (submitError) setSubmitError("");
                          }}
                          placeholder={
                            locale === "en"
                              ? "Please describe your preferred profession, nationality, or inquiry..."
                              : "اكتب استفسارك، المهنة المطلوبة، أو تفاصيل العقد هنا..."
                          }
                          className="w-full bg-white dark:bg-[#071f2d] border border-slate-200 dark:border-[#144358] rounded-xl px-4 py-2.5 text-xs text-[#0a2c3d] dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:border-[#207281] dark:focus:border-teal-400 focus:ring-2 focus:ring-[#207281]/15 focus:outline-hidden resize-none leading-relaxed"
                        />
                      </div>

                      {submitError && (
                        <div
                          role="alert"
                          aria-live="assertive"
                          className="flex items-start gap-2.5 rounded-xl border border-rose-300 bg-rose-50 dark:bg-rose-950/40 dark:border-rose-800 p-3 text-xs font-bold text-rose-800 dark:text-rose-200"
                        >
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                          <span>{submitError}</span>
                        </div>
                      )}

                      {/* Submit Button */}
                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full min-h-[44px] py-3.5 bg-[#207281] hover:bg-[#165662] text-white rounded-xl text-xs sm:text-sm font-black transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer hover:scale-[1.01] active:scale-95 disabled:opacity-70 disabled:pointer-events-none"
                      >
                        {loading ? (
                          <Loader2 className="w-4 h-4 animate-spin text-white" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                        <span>
                          {locale === "en"
                            ? "Submit Inquiry Now"
                            : "إرسال الاستفسار الآن"}
                        </span>
                      </button>
                    </form>
                  )}
                </div>
              </div>

              {/* Right Column: HQ Address, Working Hours & Embedded Map (6 cols) */}
              <div className="lg:col-span-6 bg-white dark:bg-[#0b2535] border border-slate-200/90 dark:border-[#144358] rounded-3xl p-7 sm:p-10 flex flex-col justify-between shadow-xs">
                <div>
                  <div className="flex items-center justify-between gap-4 mb-2">
                    <h2 className="text-2xl font-black text-[#0a2c3d] dark:text-white tracking-tight">
                      {locale === "en"
                        ? "Visit Our Unaizah Office"
                        : "زيارة مقر كفاءة في عنيزة"}
                    </h2>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 rounded-full border border-emerald-200/60 dark:border-emerald-700/40">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span>
                        {locale === "en" ? "Open Now" : "مفتوح لاستقبالكم"}
                      </span>
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-300 mb-5 leading-relaxed flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#207281] dark:text-teal-300 shrink-0" />
                    <span>
                      {officeAddress}
                    </span>
                  </p>

                  {/* Embedded Google Map */}
                  <div className="w-full h-[280px] sm:h-[320px] rounded-2xl overflow-hidden border border-slate-200 dark:border-[#144358] relative bg-slate-100 dark:bg-[#071f2d] shadow-inner">
                    <iframe
                      title="موقع شركة كفاءة للاستقدام على خرائط جوجل"
                      src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3618.347318021156!2d43.9912759!3d26.0827289!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1581e18d6e32644b%3A0x86134b223eb39e99!2z2YXZg9iq2Kgg2YPZgdin2KHYqSDZhNmE2KXYs9iq2YLYr9in2YU!5e0!3m2!1sar!2ssa!4v1700000000000!5m2!1sar!2ssa"
                      width="100%"
                      height="100%"
                      style={{ border: 0 }}
                      allowFullScreen={false}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="w-full h-full dark:contrast-[0.9] dark:brightness-[0.85] dark:invert-[0.9] dark:hue-rotate-[180deg]"
                    />
                  </div>

                  {/* Office Hours Table */}
                  <div className="mt-5 p-4 rounded-2xl bg-[#f8fafb] dark:bg-[#071f2d] border border-slate-200/80 dark:border-[#144358] space-y-2 text-xs">
                    <div className="flex items-center justify-between font-bold text-[#0a2c3d] dark:text-white">
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-[#207281] dark:text-teal-300" />
                        <span>
                          {locale === "en"
                            ? "Morning Shift"
                            : "الفترة الصباحية (السبت - الخميس)"}
                        </span>
                      </span>
                      <span className="font-mono text-slate-600 dark:text-slate-300">
                        9:00 AM - 1:00 PM
                      </span>
                    </div>

                    <div className="flex items-center justify-between font-bold text-[#0a2c3d] dark:text-white pt-2 border-t border-slate-200/60 dark:border-[#144358]">
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-[#207281] dark:text-teal-300" />
                        <span>
                          {locale === "en"
                            ? "Evening Shift"
                            : "الفترة المسائية (السبت - الخميس)"}
                        </span>
                      </span>
                      <span className="font-mono text-slate-600 dark:text-slate-300">
                        4:00 PM - 9:00 PM
                      </span>
                    </div>

                    <div className="flex items-center justify-between font-bold text-slate-400 dark:text-slate-400 pt-2 border-t border-slate-200/60 dark:border-[#144358]">
                      <span>{locale === "en" ? "Friday" : "يوم الجمعة"}</span>
                      <span className="text-amber-600 dark:text-amber-400 font-bold">
                        {locale === "en" ? "Weekly Holiday" : "إجازة أسبوعية"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 dark:border-[#144358] flex items-center justify-between">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {locale === "en"
                      ? "Need driving directions?"
                      : "هل تحتاج توجيهات للوصول؟"}
                  </span>
                  <a
                    href="https://maps.google.com/?q=مكتب+كفاءة+للاستقدام+عنيزة"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-black text-[#207281] dark:text-teal-300 hover:underline"
                  >
                    <span>
                      {locale === "en"
                        ? "Open Google Maps App"
                        : "فتح في تطبيق خرائط Google"}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Fast-Lane Recruitment Specialists (Direct Customer Service & Sales) */}
        <HomeCustomerService />

        {/* 6. Quick Contact FAQs Accordion */}
        <section className="py-16 sm:py-20 bg-white dark:bg-[#061822]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              <span className="text-xs font-bold text-[#207281] dark:text-teal-300 bg-[#f0f8f9] dark:bg-[#071f2d] px-4 py-1.5 rounded-full border border-[#207281]/20 dark:border-teal-700/40 mb-2 inline-block font-mono">
                {locale === "en"
                  ? "COMMON INQUIRIES"
                  : "الأسئلة الشائعة حول التواصل"}
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0a2c3d] dark:text-white tracking-tight">
                {locale === "en"
                  ? "Frequently Asked Questions"
                  : "إجابات سريعة تهمك قبل التواصل"}
              </h3>
            </div>

            <div className="space-y-3">
              {FAQS.map((faq, idx) => {
                const isOpen = activeFaq === idx;
                return (
                  <div
                    key={idx}
                    className="bg-[#f8fafb] dark:bg-[#0b2535] border border-slate-200/90 dark:border-[#144358] rounded-2xl overflow-hidden transition-all duration-200"
                  >
                    <button
                      type="button"
                      onClick={() => setActiveFaq(isOpen ? null : idx)}
                      className="w-full p-5 text-start flex items-center justify-between gap-4 font-bold text-sm text-[#0a2c3d] dark:text-white hover:text-[#207281] dark:hover:text-teal-300 transition-colors cursor-pointer"
                    >
                      <span className="leading-snug">
                        {locale === "en" ? faq.qEn : faq.qAr}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-400 dark:text-slate-400 shrink-0 transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-[#207281] dark:text-teal-300" : ""
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div className="px-5 pb-5 pt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-200/60 dark:border-[#144358] animate-in fade-in duration-150">
                        {locale === "en" ? faq.aEn : faq.aAr}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* 7. Footer & Floating Support */}
      <Footer />
      <FloatingContact />
    </div>
  );
}
