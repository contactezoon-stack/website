"use client";

import React, { useState } from "react";

export type FlagFormat = "svg" | "png" | "webp";

/**
 * Generate official Flagcdn.com URL for any of the 254 ISO country codes.
 * Powered by Flagpedia.net on Cloudflare CDN.
 */
export function getFlagcdnUrl(
  countryCode: string,
  format: FlagFormat = "svg",
  width: 20 | 40 | 80 | 160 | 320 = 80
): string {
  if (!countryCode) return "";
  const code = countryCode.trim().toLowerCase();
  if (format === "svg") {
    return `https://flagcdn.com/${code}.svg`;
  }
  if (format === "webp") {
    return `https://flagcdn.com/w${width}/${code}.webp`;
  }
  return `https://flagcdn.com/w${width}/${code}.png`;
}

interface CountryFlagProps {
  code: string;
  name?: string;
  emoji?: string;
  format?: FlagFormat;
  width?: 20 | 40 | 80 | 160 | 320;
  className?: string;
  imgClassName?: string;
}

/**
 * Reusable Country Flag component with crisp Flagcdn vector SVG rendering,
 * Cloudflare CDN acceleration, and automatic graceful fallback.
 */
export function CountryFlag({
  code,
  name,
  emoji = "🌐",
  format = "svg",
  width = 80,
  className = "",
  imgClassName = "w-full h-full object-cover",
}: CountryFlagProps) {
  const [hasError, setHasError] = useState(false);
  const flagUrl = getFlagcdnUrl(code, format, width);

  if (!code) {
    return <span className={`select-none ${className}`}>{emoji}</span>;
  }

  if (hasError) {
    // Fallback: try PNG if SVG failed, or display emoji
    return (
      <span
        title={name || code}
        className={`inline-flex items-center justify-center select-none text-base ${className}`}
      >
        {emoji}
      </span>
    );
  }

  return (
    <span
      className={`inline-block overflow-hidden relative shrink-0 ${className}`}
      title={name ? `${name} (${code.toUpperCase()})` : code.toUpperCase()}
    >
      <img
        src={flagUrl}
        alt={name ? `علم ${name}` : `Flag of ${code}`}
        loading="lazy"
        onError={() => setHasError(true)}
        className={`${imgClassName} transition-opacity duration-200`}
      />
    </span>
  );
}

/**
 * Standard Flagpedia / Flagcdn attribution badge
 */
export function FlagpediaAttributionBadge({ className = "" }: { className?: string }) {
  return (
    <a
      href="https://flagpedia.net"
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-1.5 text-[11px] text-slate-500 hover:text-[#207281] transition-colors ${className}`}
      title="Country flags provided by Flagpedia.net via Flagcdn"
    >
      <span>أعلام الدول عبر Flagpedia</span>
      <span className="text-[9px] font-mono px-1 rounded bg-slate-100 text-slate-600 border border-slate-200">
        Flagcdn
      </span>
    </a>
  );
}
