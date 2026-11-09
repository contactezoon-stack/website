"use client";

import React, { useState } from "react";
import { Send, Phone, MessageCircle, MapPin, Clock, CheckCircle2, ExternalLink } from "lucide-react";
import { useTranslation } from "@/i18n/context";

export function HomeContact() {
  const { t, locale, direction } = useTranslation();
  const [submitted, setSubmitted] = useState(false);
  const [subject, setSubject] = useState("استفسار");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <section className="py-20 bg-[#f8fafb] dark:bg-[#071a24] border-b border-[#e8edf0] dark:border-slate-800/80 transition-colors duration-300" id="contact" dir={direction}>
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center mb-14">
          <span className="inline-block px-3 py-1 rounded-full bg-[#f0f8f9] dark:bg-teal-950/40 text-[#288596] dark:text-teal-300 text-xs font-mono font-bold mb-2 border border-[#288596]/20 dark:border-teal-700/40">
            {t.home.contact.badge}
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0a2c3d] dark:text-white tracking-tight">
            {t.home.contact.title}
          </h2>
          <p className="text-xs sm:text-sm text-[#5c727d] dark:text-slate-300 mt-2">
            {t.home.contact.subtitle}
          </p>
        </div>

        {/* Split Grid: Form + Google Map */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch max-w-6xl mx-auto">
          
          {/* Interactive Contact Form (6 cols) */}
          <div className="lg:col-span-6 bg-white dark:bg-[#0b2535] border border-[#e8edf0] dark:border-slate-700/60 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col justify-between">
            {submitted ? (
              <div className="py-16 text-center space-y-3">
                <div className="w-14 h-14 rounded-full bg-[#f0f8f9] dark:bg-teal-950/40 text-[#288596] dark:text-teal-300 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="font-extrabold text-xl text-[#0a2c3d] dark:text-white">
                  {t.home.contact.successTitle}
                </h3>
                <p className="text-xs text-[#5c727d] dark:text-slate-300 max-w-sm mx-auto">
                  {t.home.contact.successDesc}
                </p>
                <button
                  onClick={() => {
                    setSubmitted(false);
                    setName("");
                    setPhone("");
                    setMessage("");
                  }}
                  className="mt-4 px-6 py-2.5 rounded-xl bg-[#288596] text-white text-xs font-bold cursor-pointer"
                >
                  {t.home.contact.sendNew}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#0a2c3d] dark:text-slate-200 block">
                      {t.home.contact.fullName}
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t.home.contact.namePlaceholder}
                      className="w-full bg-[#fbfcfc] dark:bg-[#071a24] border border-[#e8edf0] dark:border-slate-700 rounded-xl py-3 px-3.5 text-xs text-[#0a2c3d] dark:text-white placeholder-slate-400 focus:outline-hidden focus:border-[#288596] focus:ring-2 focus:ring-[#288596]/15 transition-all"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#0a2c3d] dark:text-slate-200 block">
                      {t.home.contact.phone}
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="05xxxxxxxx"
                      dir="ltr"
                      className="w-full bg-[#fbfcfc] dark:bg-[#071a24] border border-[#e8edf0] dark:border-slate-700 rounded-xl py-3 px-3.5 text-xs text-[#0a2c3d] dark:text-white placeholder-slate-400 focus:outline-hidden focus:border-[#288596] focus:ring-2 focus:ring-[#288596]/15 transition-all font-mono text-start"
                    />
                  </div>
                </div>

                {/* Subject Options */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#0a2c3d] dark:text-slate-200 block">
                    {t.home.contact.subject}
                  </label>
                  <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#0a2c3d] dark:text-slate-300 pt-1">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="subject"
                        value="استفسار"
                        checked={subject === "استفسار"}
                        onChange={() => setSubject("استفسار")}
                        className="accent-[#288596]"
                      />
                      <span>{t.home.contact.inquiry}</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="subject"
                        value="طلب استقدام"
                        checked={subject === "طلب استقدام"}
                        onChange={() => setSubject("طلب استقدام")}
                        className="accent-[#288596]"
                      />
                      <span>{t.home.contact.request}</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="subject"
                        value="ملاحظة أو شكوى"
                        checked={subject === "ملاحظة أو شكوى"}
                        onChange={() => setSubject("ملاحظة أو شكوى")}
                        className="accent-[#288596]"
                      />
                      <span>{t.home.contact.feedback}</span>
                    </label>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#0a2c3d] dark:text-slate-200 block">
                    {t.home.contact.message}
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t.home.contact.messagePlaceholder}
                    className="w-full bg-[#fbfcfc] dark:bg-[#071a24] border border-[#e8edf0] dark:border-slate-700 rounded-xl py-3 px-3.5 text-xs text-[#0a2c3d] dark:text-white placeholder-slate-400 focus:outline-hidden focus:border-[#288596] focus:ring-2 focus:ring-[#288596]/15 transition-all resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#288596] hover:bg-[#1e6b7a] text-white py-3.5 px-6 rounded-xl text-xs font-bold transition-all shadow-[0_4px_14px_rgba(40,133,150,0.25)] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{t.home.contact.send}</span>
                  <Send className={`w-4 h-4 ${direction === "ltr" ? "rotate-180" : ""}`} />
                </button>
              </form>
            )}
          </div>

          {/* Left: Google Map Frame + Quick Details (6 cols) */}
          <div className="lg:col-span-6 bg-white dark:bg-[#0b2535] border border-[#e8edf0] dark:border-slate-700/60 rounded-3xl overflow-hidden shadow-sm flex flex-col justify-between">
            <div className="h-64 sm:h-72 w-full relative group">
              <iframe
                title={locale === "en" ? "Kafaa Recruitment Office Location in Unaizah" : "موقع مكتب كفاءة للاستقدام بعنيزة"}
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3583.6579998150414!2d43.9806875!3d26.0774375!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1581ed01fa4d4e77%3A0x5318c069417a1235!2z2YXZg9iq2Kgg2YPZgdin2KHYqSDZhNmE2KfYs9iq2YLYr9in2YU!5e0!3m2!1sar!2ssa!4v1710000000000!5m2!1sar!2ssa"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <a
                href="https://maps.google.com/?cid=7474591436681583481"
                target="_blank"
                rel="noopener noreferrer"
                className={`absolute top-3 ${direction === "rtl" ? "right-3" : "left-3"} bg-white/95 dark:bg-slate-900/90 hover:bg-white text-[#0a2c3d] dark:text-white hover:text-[#288596] px-3 py-1.5 rounded-xl text-[11px] font-bold shadow-md flex items-center gap-1.5 transition-all backdrop-blur-xs border border-[#e8edf0] dark:border-slate-700`}
              >
                <span>{t.home.contact.openGoogleMaps}</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#288596]" />
              </a>
            </div>

            <div className="p-6 space-y-3.5 text-xs text-[#5c727d] dark:text-slate-300">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#288596] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#0a2c3d] dark:text-white block font-bold">{t.home.contact.hq}</strong>
                  <a
                    href="https://maps.google.com/?cid=7474591436681583481"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#288596] dark:hover:text-teal-300 transition-colors inline-block"
                  >
                    {t.home.contact.address}
                  </a>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2 border-t border-[#f0f4f5] dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#288596]" />
                  <a href="tel:0163637171" className="font-bold text-[#0a2c3d] dark:text-white hover:text-[#288596] dark:hover:text-teal-300" dir="ltr">
                    0163637171
                  </a>
                </div>

                <div className="flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-[#25D366]" />
                  <a href="https://api.whatsapp.com/send?phone=966532986666" target="_blank" rel="noopener noreferrer" className="font-bold text-[#0a2c3d] dark:text-white hover:text-[#288596] dark:hover:text-teal-300" dir="ltr">
                    0532986666
                  </a>
                </div>

                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#837c50]" />
                  <span>{t.home.contact.hours}</span>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
