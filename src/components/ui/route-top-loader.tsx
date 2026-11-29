"use client";

import React, { useEffect, useState, useTransition } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export function RouteTopLoader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  // When pathname or searchParams change, mark loading complete
  useEffect(() => {
    if (!isLoading) return;
    const progressTimer = setTimeout(() => setProgress(100), 0);
    const resetTimer = setTimeout(() => {
      setIsLoading(false);
      setProgress(0);
    }, 250);
    return () => {
      clearTimeout(progressTimer);
      clearTimeout(resetTimer);
    };
  }, [pathname, searchParams, isLoading]);

  // Listen to navigation clicks on internal links
  useEffect(() => {
    const handleAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest("a");
      if (!target) return;

      const href = target.getAttribute("href");
      if (!href) return;

      // Ignore external links, anchors, or new tabs
      if (
        href.startsWith("http") ||
        href.startsWith("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        target.target === "_blank" ||
        e.ctrlKey ||
        e.metaKey
      ) {
        return;
      }

      // If pointing to a different path
      if (href !== window.location.pathname) {
        setIsLoading(true);
        setProgress(25);
        setTimeout(() => setProgress(65), 120);
        setTimeout(() => setProgress(85), 350);
      }
    };

    window.addEventListener("click", handleAnchorClick, { capture: true });
    return () => {
      window.removeEventListener("click", handleAnchorClick, { capture: true });
    };
  }, []);

  if (!isLoading && progress === 0) return null;

  return (
    <div
      className="fixed top-0 left-0 right-0 z-[9999] pointer-events-none h-[3px] bg-transparent"
      aria-hidden="true"
    >
      <div
        className="h-full bg-gradient-to-r from-[#0a2c3d] via-[#207281] to-teal-400 shadow-[0_0_12px_rgba(32,114,129,0.7)] transition-all duration-300 ease-out"
        style={{
          width: `${progress}%`,
          opacity: progress === 100 ? 0 : 1,
        }}
      />
    </div>
  );
}
