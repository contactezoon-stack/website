"use client";

import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "@/i18n/context";

interface CounterProps {
  end: number;
  duration?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  formatNumber?: boolean;
  isVisible: boolean;
}

function AnimatedNumber({
  end,
  duration = 1200,
  decimals = 0,
  prefix = "",
  suffix = "",
  formatNumber = true,
  isVisible,
}: CounterProps) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isVisible) return;

    let startTimestamp: number | null = null;
    let animationFrameId: number;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const elapsed = timestamp - startTimestamp;
      const progress = Math.min(elapsed / duration, 1);

      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const current = easeProgress * end;

      setCount(current);

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(step);
      } else {
        setCount(end);
      }
    };

    animationFrameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationFrameId);
  }, [end, duration, isVisible]);

  let displayValue: string;
  if (decimals > 0) {
    displayValue = count.toFixed(decimals);
  } else {
    const intVal = Math.floor(count);
    displayValue = formatNumber ? intVal.toLocaleString("en-US") : intVal.toString();
  }

  return (
    <span className="tabular-nums">
      {prefix}
      {displayValue}
      {suffix}
    </span>
  );
}

export function HomeStats() {
  const { t, locale, direction } = useTranslation();
  const sectionRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="py-16 bg-white border-b border-[#e8edf0]" id="stats" dir={direction}>
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center mb-10">
          <span className="inline-block px-3 py-1 rounded-full bg-[#f0f8f9] text-[#288596] text-xs font-mono font-bold mb-2 border border-[#288596]/20">
            {t.home.stats.badge}
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0a2c3d] tracking-tight">
            {t.home.stats.title}
          </h2>
          <p className="text-xs sm:text-sm text-[#5c727d] mt-2">
            {t.home.stats.subtitle}
          </p>
        </div>

        {/* Stats Container Box */}
        <div className="bg-[#f8fafb] border border-[#e8edf0] rounded-3xl p-8 sm:p-12 shadow-sm max-w-5xl mx-auto">
          <div className={`grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-y md:divide-y-0 md:divide-x ${direction === "rtl" ? "md:divide-x-reverse" : ""} divide-[#e8edf0]`}>
            
            {/* Stat 1: 1,850+ */}
            <div className="pt-4 md:pt-0">
              <div className="font-mono text-3xl sm:text-4xl lg:text-5xl font-black text-[#0a2c3d] tracking-tight">
                <AnimatedNumber
                  end={1850}
                  duration={1200}
                  suffix="+"
                  formatNumber={true}
                  isVisible={isVisible}
                />
              </div>
              <p className="text-xs sm:text-sm text-[#5c727d] font-bold mt-2">
                {t.home.stats.stat1}
              </p>
            </div>

            {/* Stat 2: 98.4% */}
            <div className="pt-4 md:pt-0">
              <div className="font-mono text-3xl sm:text-4xl lg:text-5xl font-black text-[#288596] tracking-tight">
                <AnimatedNumber
                  end={98.4}
                  duration={1200}
                  decimals={1}
                  suffix="%"
                  isVisible={isVisible}
                />
              </div>
              <p className="text-xs sm:text-sm text-[#5c727d] font-bold mt-2">
                {t.home.stats.stat2}
              </p>
            </div>

            {/* Stat 3: 100% */}
            <div className="pt-4 md:pt-0">
              <div className="font-mono text-3xl sm:text-4xl lg:text-5xl font-black text-[#0a2c3d] tracking-tight">
                <AnimatedNumber
                  end={100}
                  duration={1200}
                  suffix="%"
                  isVisible={isVisible}
                />
              </div>
              <p className="text-xs sm:text-sm text-[#5c727d] font-bold mt-2">
                {locale === "en" ? "Musaned Documentation" : "توثيق عبر مساند"}
              </p>
            </div>

            {/* Stat 4: 90 Days */}
            <div className="pt-4 md:pt-0">
              <div className="font-mono text-3xl sm:text-4xl lg:text-5xl font-black text-[#207281] tracking-tight">
                <AnimatedNumber
                  end={90}
                  duration={1200}
                  suffix={locale === "en" ? " Days" : " يوماً"}
                  isVisible={isVisible}
                />
              </div>
              <p className="text-xs sm:text-sm text-[#5c727d] font-bold mt-2">
                {locale === "en" ? "Official Warranty" : "ضمان استبدال رسمي"}
              </p>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}
