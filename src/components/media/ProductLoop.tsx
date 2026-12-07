"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { useHasMounted } from "@/lib/use-has-mounted";
import { detectVideoSupport } from "@/components/media/detect-video-support";
import type { ProductLoopSources } from "@/components/media/product-loop-sources";

export {
  PRODUCT_LOOP_IDS,
  productLoopSources,
  type ProductLoopId,
  type ProductLoopSources,
} from "@/components/media/product-loop-sources";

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
 * Not VideoEmbed: no YouTube; WCAG 2.2.2 pause control; SSR/pre-hydration
 * and prefers-reduced-motion render the poster only (no video start).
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
  const t = useTranslations("common.productLoop");
  const prefersReduced = useReducedMotion();
  const mounted = useHasMounted();
  const videoSupported = useVideoSupported();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);

  const still = stillSrc ?? posterSrc;
  const frameClass = cn(
    "border-border h-auto w-full max-w-full rounded-none border object-cover shadow-none",
    className
  );

  function togglePause() {
    const video = videoRef.current;
    if (video) {
      if (video.paused) {
        void video.play();
        setPaused(false);
      } else {
        video.pause();
        setPaused(true);
      }
      return;
    }
    setPaused((p) => !p);
  }

  const pauseControl = (
    <button
      type="button"
      data-product-loop-pause
      className="border-border bg-background/90 text-foreground absolute right-2 bottom-2 z-10 inline-flex size-9 items-center justify-center border"
      aria-pressed={paused}
      aria-label={paused ? t("play") : t("pause")}
      onClick={togglePause}
    >
      {paused ? (
        <Play className="size-4" aria-hidden="true" />
      ) : (
        <Pause className="size-4" aria-hidden="true" />
      )}
    </button>
  );

  // SSR, first client paint, and reduced motion: poster only — never start <video>.
  if (!mounted || prefersReduced === true) {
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

  // GIF only when video cannot play and motion is allowed — pause swaps to still.
  if (!videoSupported) {
    return (
      <div className="relative max-w-full min-w-0">
        {/* eslint-disable-next-line @next/next/no-img-element -- animated GIF fallback */}
        <img
          src={paused ? still : gifSrc}
          alt={alt}
          width={width}
          height={height}
          className={frameClass}
          data-product-loop={paused ? "still" : "gif"}
        />
        {pauseControl}
      </div>
    );
  }

  return (
    <div className="relative max-w-full min-w-0">
      <video
        ref={videoRef}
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
      {pauseControl}
    </div>
  );
}
