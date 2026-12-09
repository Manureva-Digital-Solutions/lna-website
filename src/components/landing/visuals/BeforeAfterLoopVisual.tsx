"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useHasMounted } from "@/lib/use-has-mounted";

/** Desktop CSS frame (2× source 1840×1000). */
export const BEFORE_AFTER_LOOP_DESKTOP_W = 920;
export const BEFORE_AFTER_LOOP_DESKTOP_H = 500;
/** Mobile CSS frame (source 720×1410 → 480×940). */
export const BEFORE_AFTER_LOOP_MOBILE_W = 480;
export const BEFORE_AFTER_LOOP_MOBILE_H = 940;

/** Matches site `min-[672px]`. */
export const BEFORE_AFTER_LOOP_MOBILE_MEDIA = "(max-width: 671px)";

export type BeforeAfterLoopSources = {
  webmSrc: string;
  mp4Src: string;
  mobileWebmSrc: string;
  mobileMp4Src: string;
  posterSrc: string;
  mobilePosterSrc: string;
};

/** LNAW-160 — P2 before/after packs under /media/loops/lna-before-after-{fr|en}*. */
export function beforeAfterLoopSources(locale: string): BeforeAfterLoopSources {
  const lang = locale === "fr" ? "fr" : "en";
  const base = `/media/loops/lna-before-after-${lang}`;
  return {
    webmSrc: `${base}.webm`,
    mp4Src: `${base}.mp4`,
    mobileWebmSrc: `${base}-mobile.webm`,
    mobileMp4Src: `${base}-mobile.mp4`,
    posterSrc: `${base}-poster.webp`,
    mobilePosterSrc: `${base}-mobile-poster.webp`,
  };
}

/**
 * LNAW-160 — pre-recorded today-vs-LNA loop (same pattern as StepsLoopVisual / LNAW-159).
 * preload=none until in view; mobile sources via media query; reduced-motion → poster.
 */
export function BeforeAfterLoopVisual() {
  const t = useTranslations("home.bands.fields");
  const tLoop = useTranslations("common.productLoop");
  const locale = useLocale();
  const prefersReduced = useReducedMotion();
  const mounted = useHasMounted();
  const sources = beforeAfterLoopSources(locale);
  const alt = t("videoAlt");

  const figureRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [awaitingFirstFrame, setAwaitingFirstFrame] = useState(true);

  const showPosterOnly = !mounted || prefersReduced === true;

  useEffect(() => {
    const el = figureRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || showPosterOnly) return;
    const onPlay = () => {
      setPlaying(true);
      setAwaitingFirstFrame(false);
    };
    const onPause = () => setPlaying(false);
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    return () => {
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
    };
  }, [showPosterOnly, sources.webmSrc]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || showPosterOnly) return;

    video.muted = true;
    video.defaultMuted = true;

    if (inView && !userPaused) {
      if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
        video.load();
      }
      void video.play().catch(() => {
        /* autoplay blocked or media not ready */
      });
      return;
    }

    try {
      video.pause();
    } catch {
      /* jsdom */
    }
  }, [inView, userPaused, showPosterOnly, sources.webmSrc]);

  function togglePause() {
    const video = videoRef.current;
    if (!video) return;
    if (playing) {
      setUserPaused(true);
      try {
        video.pause();
      } catch {
        /* jsdom */
      }
      return;
    }
    setUserPaused(false);
    if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
      video.load();
    }
    void video.play().catch(() => {
      /* ignore */
    });
  }

  const posterPicture = (
    <picture data-before-after-loop-poster>
      <source
        media={BEFORE_AFTER_LOOP_MOBILE_MEDIA}
        srcSet={sources.mobilePosterSrc}
        type="image/webp"
      />
      {}
      <img
        className="absolute inset-0 block size-full object-cover"
        src={sources.posterSrc}
        alt={alt}
        width={BEFORE_AFTER_LOOP_DESKTOP_W}
        height={BEFORE_AFTER_LOOP_DESKTOP_H}
      />
    </picture>
  );

  return (
    <figure
      ref={figureRef}
      data-before-after-loop
      data-state={playing ? "playing" : "paused"}
      className={cn(
        "bg-gray-10 relative m-0 w-full overflow-hidden rounded-none",
        "aspect-[480/940] min-[672px]:aspect-[920/500]"
      )}
    >
      {showPosterOnly ? (
        posterPicture
      ) : (
        <>
          <video
            ref={videoRef}
            className="absolute inset-0 block size-full object-cover"
            width={BEFORE_AFTER_LOOP_DESKTOP_W}
            height={BEFORE_AFTER_LOOP_DESKTOP_H}
            muted
            loop
            playsInline
            preload="none"
            poster={sources.posterSrc}
            aria-hidden="true"
            data-before-after-loop-video
          >
            <source
              src={sources.mobileWebmSrc}
              type="video/webm"
              media={BEFORE_AFTER_LOOP_MOBILE_MEDIA}
            />
            <source
              src={sources.mobileMp4Src}
              type="video/mp4"
              media={BEFORE_AFTER_LOOP_MOBILE_MEDIA}
            />
            <source src={sources.webmSrc} type="video/webm" />
            <source src={sources.mp4Src} type="video/mp4" />
          </video>
          {awaitingFirstFrame ? (
            <div
              className="pointer-events-none absolute inset-0"
              aria-hidden="true"
              data-before-after-loop-poster-pending
            >
              <picture>
                <source
                  media={BEFORE_AFTER_LOOP_MOBILE_MEDIA}
                  srcSet={sources.mobilePosterSrc}
                  type="image/webp"
                />
                {}
                <img
                  className="absolute inset-0 block size-full object-cover"
                  src={sources.posterSrc}
                  alt=""
                  width={BEFORE_AFTER_LOOP_DESKTOP_W}
                  height={BEFORE_AFTER_LOOP_DESKTOP_H}
                />
              </picture>
            </div>
          ) : null}
          {/* eslint-disable-next-line @next/next/no-img-element -- a11y alt carrier */}
          <img
            className="sr-only"
            src={sources.posterSrc}
            alt={alt}
            width={BEFORE_AFTER_LOOP_DESKTOP_W}
            height={BEFORE_AFTER_LOOP_DESKTOP_H}
            data-before-after-loop-alt
          />
          <button
            type="button"
            data-before-after-loop-pause
            className={cn(
              "border-gray-30 bg-background text-foreground hover:bg-gray-20",
              "absolute right-3 bottom-2.5 z-10 grid size-8 place-items-center border",
              "focus-visible:outline-primary cursor-pointer rounded-none focus-visible:outline-2 focus-visible:outline-offset-1"
            )}
            aria-pressed={!playing}
            aria-label={playing ? tLoop("pause") : tLoop("play")}
            onClick={togglePause}
          >
            {playing ? (
              <Pause className="size-3.5" aria-hidden="true" />
            ) : (
              <Play className="size-3.5" aria-hidden="true" />
            )}
          </button>
        </>
      )}
    </figure>
  );
}
