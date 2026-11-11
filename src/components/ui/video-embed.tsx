"use client";

import React from "react";

export function getEmbedVideoUrl(url?: string | null): {
  isYouTube: boolean;
  embedUrl: string;
} {
  if (!url) return { isYouTube: false, embedUrl: "" };
  const clean = url.trim();

  // YouTube Matcher (handles watch?v=, youtu.be/, embed/, shorts/)
  const ytRegex =
    /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/|youtube\.com\/shorts\/)([^"&?\/\s]{11})/;
  const match = clean.match(ytRegex);

  if (match && match[1]) {
    return {
      isYouTube: true,
      embedUrl: `https://www.youtube-nocookie.com/embed/${match[1]}?autoplay=1&rel=0&modestbranding=1`,
    };
  }

  return { isYouTube: false, embedUrl: clean };
}

interface VideoEmbedProps {
  url?: string | null;
  title?: string;
  className?: string;
  autoPlay?: boolean;
}

export function VideoEmbed({
  url,
  title = "Video Player",
  className = "w-full h-full",
  autoPlay = true,
}: VideoEmbedProps) {
  if (!url) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-900 text-slate-400 text-xs font-bold">
        لا يتوفر رابط فيديو لهذه السيرة حالياً
      </div>
    );
  }

  const { isYouTube, embedUrl } = getEmbedVideoUrl(url);

  if (isYouTube) {
    return (
      <iframe
        src={embedUrl}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className={`${className} border-0 rounded-2xl`}
      />
    );
  }

  return (
    <video
      src={url}
      controls
      autoPlay={autoPlay}
      playsInline
      className={`${className} object-contain rounded-2xl`}
    />
  );
}
