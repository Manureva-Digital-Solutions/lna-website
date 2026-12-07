"use client";

import { useSyncExternalStore } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useHasMounted } from "@/lib/use-has-mounted";
import { detectVideoSupport } from "@/components/media/detect-video-support";

/** Six product loops shipped under public/animations/{fr,en}/ (LNAW-140). */
export const PRODUCT_LOOP_IDS = [
  "library",
  "extraction",
  "mapping",
  "export",
  "access",
  "frame-ce-que-vous-obtenez",
] as const;

export type ProductLoopId = (typeof PRODUCT_LOOP_IDS)[number];

export type ProductLoopSources = {
  webmSrc: string;
  mp4Src: string;
  posterSrc: string;
  gifSrc: string;
  /** Optional still for reduced-motion; defaults to poster. */
  stillSrc?: string;
};

export function productLoopSources(
  locale: string,
  loop: ProductLoopId
): ProductLoopSources {
  const folder = locale === "fr" ? "fr" : "en";
  const base = `/animations/${folder}/${loop}`;
  return {
    webmSrc: `${base}.webm`,
    mp4Src: `${base}.mp4`,
    posterSrc: `${base}-poster.png`,
    gifSrc: `${base}.gif`,
  };
}

export type ProductLoopProps = ProductLoopSources & {
  alt: string;
  className?: string;
  width?: number;
  height?: number;
};

function subscribeVideoSupport() {
  return () => {};
}

function useVideoSupported() {
  return useSyncExternalStore(
    subscribeVideoSupport,
    detectVideoSupport,
    () => true
  );
}

/**
 * LNAW-140 — muted autoplay product loop (WebM/MP4 + poster).
 * Not VideoEmbed: no click-to-play, no YouTube, honours prefers-reduced-motion,
 * GIF only when video is unsupported and motion is allowed.
 */
export function ProductLoop({
  webmSrc,
  mp4Src,
  posterSrc,
  gifSrc,
  stillSrc,
  alt,
  className,
  width = 1600,
  height = 1000,
}: ProductLoopProps) {
  const prefersReduced = useReducedMotion();
  const mounted = useHasMounted();
  const videoSupported = useVideoSupported();

  const still = stillSrc ?? posterSrc;
  const frameClass = cn(
    "border-border h-auto w-full max-w-full rounded-none border object-cover shadow-none",
    className
  );

  // After mount: static still when the user prefers reduced motion.
  if (mounted && prefersReduced) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- static still / poster
      <img
        src={still}
        alt={alt}
        width={width}
        height={height}
        className={frameClass}
        data-product-loop="still"
      />
    );
  }

  // After mount: GIF only when video cannot play and motion is allowed.
  if (mounted && !videoSupported) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- animated GIF fallback
      <img
        src={gifSrc}
        alt={alt}
        width={width}
        height={height}
        className={frameClass}
        data-product-loop="gif"
      />
    );
  }

  return (
    <video
      className={frameClass}
      width={width}
      height={height}
      muted
      loop
      autoPlay
      playsInline
      poster={posterSrc}
      aria-label={alt}
      data-product-loop="video"
    >
      <source src={webmSrc} type="video/webm" />
      <source src={mp4Src} type="video/mp4" />
    </video>
  );
}
