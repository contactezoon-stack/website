"use client";

import React from "react";
import { 
  ShieldCheck, 
  RefreshCw, 
  HeartHandshake, 
  FileCheck, 
  Headphones, 
  AlertCircle
} from "lucide-react";

const GUARANTEES = [
  {
    icon: RefreshCw,
    title: "ضمان الاستبدال لمدة 90 يوماً",
    desc: "وفق اللائحة المعتمدة من وزارة الموارد البشرية ومنصة مساند، نضمن استبدال العاملة أو استرجاع التكلفة في حالات (رفض العمل، المرض، الحمل، أو عدم المطابقة).",
  },
  {
    icon: ShieldCheck,
    title: "فحص طبي معتمد (Wafid)",
    desc: "إجراء فحوصات طبية ومخبرية دقيقة وموثقة صادرة عن المراكز الصحية المعتمدة من مجلس الصحة لدول مجلس التعاون الخليجي قبل إنهاء إجراءات السفر.",
  },
  {
    icon: FileCheck,
    title: "توثيق حكومي رسمي 100%",
    desc: "جميع العقود والاتفاقيات والمدفوعات تتم حصراً عبر منصة مساند الحكومية المعتمدة، مع حفظ حقوق صاحب العمل والعاملة بموجب الأنظمة السعودية.",
  },
  {
    icon: Headphones,
    title: "خدمة عملاء ومتابعة ميدانية",
    desc: "فريق متخصص ومؤهل للتواصل والمتابعة على مدار الأسبوع للإجابة عن الاستفسارات وتسهيل إجراءات الاستقبال والتسليم والتوجيه.",
  },
];

export function HomeGuarantees() {
  return (
    <section className="py-20 bg-[#fbfcfc] border-b border-[#e8edf0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#f0f8f9] text-[#288596] text-xs font-mono font-bold mb-3 border border-[#288596]/20">
            <HeartHandshake className="w-4 h-4 text-[#288596]" />
            ضمانات ومزايا مكتب كفاءة
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0a2c3d] tracking-tight">
            ثقة واطمئنان مع كل عقد استقدام
          </h2>
          <p className="text-xs sm:text-sm text-[#5c727d] mt-3 leading-relaxed max-w-xl mx-auto">
            نضع مصداقية الخدمة وراحة الأسرة السعودية على رأس أولوياتنا عبر تطبيق أعلى معايير الجودة والشفافية.
          </p>
        </div>

        {/* Guarantees 4-Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {GUARANTEES.map((g, idx) => {
            const Icon = g.icon;
            return (
              <div
                key={idx}
                className="group bg-white border border-[#e8edf0] hover:border-[#288596] rounded-2xl p-6 flex items-start gap-4 transition-all duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgba(40,133,150,0.08)] hover:-translate-y-1"
              >
                <div className="w-12 h-12 rounded-xl bg-[#f0f8f9] flex items-center justify-center text-[#288596] shrink-0 border border-[#288596]/20 group-hover:scale-105 transition-transform">
                  <Icon className="w-6 h-6" />
                </div>

                <div className="space-y-2">
                  <h3 className="font-extrabold text-lg text-[#0a2c3d] leading-tight">
                    {g.title}
                  </h3>
                  <p className="text-xs text-[#5c727d] leading-relaxed font-medium">
                    {g.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Operational Scope Disclaimer */}
        <div className="mt-12 max-w-4xl mx-auto bg-white border border-[#288596]/30 p-5 rounded-2xl flex items-start gap-3.5 text-xs text-[#0a2c3d] shadow-2xs">
          <AlertCircle className="w-5 h-5 text-[#288596] shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong className="font-bold text-[#0a2c3d]">تنويه نظامي معتمد:</strong> مكتب كفاءة للإستقدام (ترخيص مساند رقم 4027836) مرخص حصرياً لتقديم خدمات <strong>استقدام العمالة المنزلية بتأشيرة عمل رسمية</strong>. لا يقدم المكتب أي خدمات تأجير عمالة، ولا بيع بالتقسيط (تابي/تمارا)، ولا خدمات نقل كفالة أو تنازل.
          </div>
        </div>

      </div>
    </section>
  );
}
