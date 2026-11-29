"use client";

import React, { useState } from "react";
import {
  Send,
  Phone,
  MapPin,
  Clock,
  CheckCircle2,
  ExternalLink,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/social-icons";
import { PhoneInputWithCountry, validatePhoneNumber } from "@/components/ui/phone-input-with-country";
import { useTranslation } from "@/i18n/context";
import { useSystemSettings } from "@/context/settings-context";
import { submitCampaignLeadAction } from "@/lib/actions/campaign-leads";
import { trackContactWhatsApp, trackLeadConversion } from "@/lib/tracking/pixel-events";

export function HomeContact() {
  const { t, locale, direction } = useTranslation();
  const { getWhatsAppUrl, whatsappDisplay, contactPhone } = useSystemSettings();

  const [submitted, setSubmitted] = useState(false);
  const [trackingCode, setTrackingCode] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [loading, setLoading] = useState(false);
  const [subject, setSubject] = useState(
    locale === "en" ? "New Recruitment Request" : "طلب استقدام جديد"
  );
  const [contactMethod, setContactMethod] = useState<"whatsapp" | "phone">("whatsapp");
  const [name, setName] = useState("");
  const [callingCode, setCallingCode] = useState("+966");
  const [phone, setPhone] = useState("");
  const [fullPhone, setFullPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [message, setMessage] = useState("");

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
          : "يرجى كتابة الاسم الكامل (3 أحرف على الأقل)."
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
        campaignSlug: "home-contact",
      });
      if (!res?.success) {
        setSubmitError(
          res?.error ||
            (locale === "en"
              ? "Unable to send your inquiry right now. Please try again."
              : "تعذر إرسال الاستفسار حالياً، يرجى التأكد من البيانات والمحاولة مجدداً.")
        );
        return;
      }
      setTrackingCode(res.trackingCode || "");
      setSubmitted(true);
      trackLeadConversion({
        name: trimmedName,
        phone: submissionPhone,
        source: "home_contact_form",
      });
    } catch {
      setSubmitError(
        locale === "en"
          ? "A connection error occurred while sending your inquiry. Please try again."
          : "حدث خطأ في الاتصال أثناء إرسال الاستفسار. يرجى المحاولة مرة أخرى."
      );
    } finally {
      setLoading(false);
    }
  };

  const TOPICS = [
    {
      ar: "طلب استقدام جديد",
      en: "New Recruitment Request",
    },
    {
      ar: "الأسعار والباقات المتاحة",
      en: "Prices & Packages",
    },
    {
      ar: "متابعة عقد استقدام حالي",
      en: "Track Existing Contract",
    },
    {
      ar: "خدمة العملاء واقتراحات",
      en: "Customer Care / Suggestions",
    },
  ];

  return (
    <section
      className="py-16 sm:py-24 bg-[#f8fafb] dark:bg-[#071a24] border-b border-[#e8edf0] dark:border-slate-800/80 transition-colors duration-300"
      id="contact"
      dir={direction}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center mb-12 sm:mb-16">
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#f0f8f9] dark:bg-teal-950/40 text-[#207281] dark:text-teal-300 text-xs font-mono font-bold mb-3 border border-[#207281]/20 dark:border-teal-700/40">
            {t.home.contact.badge}
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0a2c3d] dark:text-white tracking-tight">
            {t.home.contact.title}
          </h2>
          <p className="text-xs sm:text-sm text-[#5c727d] dark:text-slate-300 mt-2.5 max-w-xl mx-auto leading-relaxed">
            {t.home.contact.subtitle}
          </p>
        </div>

        {/* 2-Columns Grid Matching the Design in Image 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch max-w-6xl mx-auto">
          {/* Column 1 (Right in RTL): Smart Inquiry Form */}
          <div className="lg:col-span-6 bg-white dark:bg-[#0b2535] border border-slate-200/90 dark:border-slate-700/60 rounded-3xl p-6 sm:p-9 flex flex-col justify-between shadow-xs">
            <div>
              {/* Card Header with Fast Response Badge */}
              <div className="flex items-center justify-between gap-4 mb-2">
                <h3 className="text-xl sm:text-2xl font-black text-[#0a2c3d] dark:text-white tracking-tight">
                  {locale === "en" ? "Send an Inquiry or Request" : "أرسل استفسارك أو طلبك"}
                </h3>
                <span className="text-xs font-bold text-[#207281] bg-[#f0f8f9] dark:bg-teal-950/50 dark:text-teal-300 px-2.5 py-1 rounded-full border border-[#207281]/20 dark:border-teal-700/40 shrink-0">
                  {locale === "en" ? "Reply in 15 min" : "رد خلال 15 دقيقة"}
                </span>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 mb-6 leading-relaxed">
                {locale === "en"
                  ? "Complete the form below and our recruitment consultant will promptly reach out to you."
                  : "املأ البيانات أدناه وسيقوم مستشار الاستقدام بالتواصل معك وتقديم كافة التفاصيل المطلوبة."}
              </p>

              {submitted ? (
                <div className="py-12 sm:py-16 text-center space-y-4 bg-[#f8fafb] dark:bg-slate-900/60 rounded-2xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 animate-in fade-in duration-300">
                  <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-inner">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h4 className="font-extrabold text-xl text-[#0a2c3d] dark:text-white">
                    {locale === "en" ? "Inquiry Received Successfully!" : "تم استلام استفسارك بنجاح!"}
                  </h4>
                  {trackingCode && (
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-slate-800 border border-emerald-200 dark:border-emerald-700 text-xs font-mono font-bold text-emerald-800 dark:text-emerald-300">
                      <span>{locale === "en" ? "Reference:" : "رقم المتابعة:"}</span>
                      <span dir="ltr">{trackingCode}</span>
                    </div>
                  )}
                  <p className="text-xs text-slate-600 dark:text-slate-300 max-w-sm mx-auto leading-relaxed">
                    {locale === "en"
                      ? "Thank you for reaching out. Our customer service representative will contact you via your preferred channel shortly."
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
                      className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition-all cursor-pointer"
                    >
                      {locale === "en" ? "Send Another Request" : "إرسال طلب جديد"}
                    </button>

                    <a
                      href={getWhatsAppUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackContactWhatsApp("home_contact_success")}
                      className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 rounded-xl bg-[#15803d] hover:bg-[#166534] text-white text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                    >
                      <WhatsAppIcon className="w-4 h-4 fill-white" />
                      <span>{locale === "en" ? "WhatsApp Us Now" : "واتساب مباشر الآن"}</span>
                    </a>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Topic Category Selection (2x2 Grid) */}
                  <div>
                    <span className="block text-xs font-bold text-[#0a2c3d] dark:text-slate-200 mb-1.5">
                      {locale === "en" ? "Inquiry Topic" : "نوع الاستفسار أو الطلب"}
                    </span>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      {TOPICS.map((item) => {
                        const label = locale === "en" ? item.en : item.ar;
                        const isSelected = subject === label;
                        return (
                          <button
                            key={item.ar}
                            type="button"
                            onClick={() => setSubject(label)}
                            aria-pressed={isSelected}
                            className={`min-h-[44px] py-2 px-3 text-xs font-bold rounded-xl border transition-all cursor-pointer text-center truncate ${
                              isSelected
                                ? "bg-[#207281] text-white border-[#207281] shadow-2xs"
                                : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Full Name */}
                  <div>
                    <label htmlFor="home-contact-name" className="block text-xs font-bold text-[#0a2c3d] dark:text-slate-200 mb-1.5">
                      {locale === "en" ? "Full Name *" : "الاسم الكامل *"}
                    </label>
                    <input
                      id="home-contact-name"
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
                      className="w-full min-h-[44px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-xs text-[#0a2c3d] dark:text-white placeholder-slate-500 focus:border-[#207281] focus:ring-2 focus:ring-[#207281]/15 focus:outline-hidden transition-colors"
                    />
                  </div>

                  {/* Phone Number with Country Dial Code */}
                  <div>
                    <label htmlFor="home-contact-phone" className="block text-xs font-bold text-[#0a2c3d] dark:text-slate-200 mb-1.5">
                      {locale === "en"
                        ? "Phone Number (with WhatsApp) *"
                        : "رقم الجوال (مع الواتساب) *"}
                    </label>
                    <PhoneInputWithCountry
                      id="home-contact-phone"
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

                  {/* Preferred Contact Method */}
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
                            ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-400 dark:border-emerald-700 shadow-2xs"
                            : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                        }`}
                      >
                        <WhatsAppIcon className="w-3.5 h-3.5 text-[#15803d] dark:text-emerald-400" />
                        <span>
                          {locale === "en"
                            ? "WhatsApp (Preferred)"
                            : "واتساب (المفضل)"}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setContactMethod("phone")}
                        aria-pressed={contactMethod === "phone"}
                        className={`min-h-[44px] py-2 px-3 rounded-xl border flex items-center justify-center gap-2 font-bold transition-all cursor-pointer ${
                          contactMethod === "phone"
                            ? "bg-[#f0f8f9] dark:bg-teal-950/40 text-[#207281] dark:text-teal-300 border-[#207281]/40 dark:border-teal-700 shadow-2xs"
                            : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                        }`}
                      >
                        <Phone className="w-3.5 h-3.5 text-[#207281] dark:text-teal-400" />
                        <span>
                          {locale === "en" ? "Phone Call" : "اتصال هاتفي"}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Message Content */}
                  <div>
                    <label htmlFor="home-contact-message" className="block text-xs font-bold text-[#0a2c3d] dark:text-slate-200 mb-1.5">
                      {locale === "en"
                        ? "Details of Inquiry or Note *"
                        : "تفاصيل الاستفسار أو الملاحظة *"}
                    </label>
                    <textarea
                      id="home-contact-message"
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (submitError) setSubmitError("");
                      }}
                      placeholder={
                        locale === "en"
                          ? "Enter your inquiry, requested profession, or contract details here..."
                          : "اكتب استفسارك، المهنة المطلوبة، أو تفاصيل العقد هنا..."
                      }
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-xs text-[#0a2c3d] dark:text-white placeholder-slate-500 focus:border-[#207281] focus:ring-2 focus:ring-[#207281]/15 focus:outline-hidden resize-none leading-relaxed transition-colors"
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

          {/* Column 2 (Left in RTL): HQ Address, Working Hours & Embedded Map */}
          <div className="lg:col-span-6 bg-white dark:bg-[#0b2535] border border-slate-200/90 dark:border-slate-700/60 rounded-3xl p-6 sm:p-9 flex flex-col justify-between shadow-xs">
            <div>
              {/* Card Header with Open Status Badge */}
              <div className="flex items-center justify-between gap-4 mb-2">
                <h3 className="text-xl sm:text-2xl font-black text-[#0a2c3d] dark:text-white tracking-tight">
                  {locale === "en"
                    ? "Visit Our Unaizah Office"
                    : "زيارة مقر كفاءة في عنيزة"}
                </h3>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 rounded-full border border-emerald-200/60 dark:border-emerald-700/40 shrink-0">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>
                    {locale === "en" ? "Open for You" : "مفتوح لاستقبالكم"}
                  </span>
                </span>
              </div>

              {/* Address subline */}
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-5 leading-relaxed flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#207281] dark:text-teal-400 shrink-0" />
                <span>
                  {locale === "en"
                    ? "Zamel Al-Sulaim Rd, Unaizah, Al-Qassim Province, Saudi Arabia"
                    : "طريق زامل السليم، عنيزة، منطقة القصيم، المملكة العربية السعودية"}
                </span>
              </p>

              {/* Embedded Google Map Frame */}
              <div className="w-full h-[260px] sm:h-[300px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700/80 relative bg-slate-100 dark:bg-slate-900 shadow-inner">
                <iframe
                  title={
                    locale === "en"
                      ? "Kafaa Recruitment Company Location on Google Maps"
                      : "موقع شركة كفاءة للاستقدام على خرائط جوجل"
                  }
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3618.347318021156!2d43.9912759!3d26.0827289!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1581e18d6e32644b%3A0x86134b223eb39e99!2z2YXZg9iq2Kgg2YPZgdin2KHYqSDZhNmE2KXYs9iq2YLYr9in2YU!5e0!3m2!1sar!2ssa!4v1700000000000!5m2!1sar!2ssa"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen={false}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full h-full dark:contrast-[0.9] dark:brightness-[0.85] dark:invert-[0.9] dark:hue-rotate-[180deg] transition-all"
                />
              </div>

              {/* Working Hours Box */}
              <div className="mt-5 p-4 rounded-2xl bg-[#f8fafb] dark:bg-[#071f2d] border border-slate-200/80 dark:border-[#144358] space-y-2 text-xs">
                {/* Morning Shift */}
                <div className="flex items-center justify-between font-bold text-[#0a2c3d] dark:text-white">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-[#207281] dark:text-[#2dd4bf]" />
                    <span>
                      {locale === "en"
                        ? "Morning Shift (Sat - Thu)"
                        : "الفترة الصباحية (السبت - الخميس)"}
                    </span>
                  </span>
                  <span className="font-mono text-slate-600 dark:text-slate-200" dir="ltr">
                    9:00 AM - 1:00 PM
                  </span>
                </div>

                {/* Evening Shift */}
                <div className="flex items-center justify-between font-bold text-[#0a2c3d] dark:text-white pt-2 border-t border-slate-200/60 dark:border-[#144358]">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-[#207281] dark:text-[#2dd4bf]" />
                    <span>
                      {locale === "en"
                        ? "Evening Shift (Sat - Thu)"
                        : "الفترة المسائية (السبت - الخميس)"}
                    </span>
                  </span>
                  <span className="font-mono text-slate-600 dark:text-slate-200" dir="ltr">
                    4:00 PM - 9:00 PM
                  </span>
                </div>

                {/* Friday Holiday */}
                <div className="flex items-center justify-between font-bold text-slate-400 dark:text-slate-500 pt-2 border-t border-slate-200/60 dark:border-slate-800">
                  <span>{locale === "en" ? "Friday" : "يوم الجمعة"}</span>
                  <span className="text-amber-600 dark:text-amber-400 font-bold">
                    {locale === "en" ? "Weekly Holiday" : "إجازة أسبوعية"}
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom Row: Directions Link */}
            <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {locale === "en"
                  ? "Need driving directions?"
                  : "هل تحتاج توجيهات للوصول؟"}
              </span>
              <a
                href="https://maps.google.com/?q=مكتب+كفاءة+للاستقدام+عنيزة"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-black text-[#207281] dark:text-teal-400 hover:underline"
              >
                <span>
                  {locale === "en"
                    ? "Open in Google Maps App"
                    : "فتح في تطبيق خرائط Google"}
                </span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
