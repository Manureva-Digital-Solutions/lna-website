"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useHasMounted } from "@/lib/use-has-mounted";

/** Desktop CSS frame (2× source 1920×608). */
export const STEPS_LOOP_DESKTOP_W = 1360;
export const STEPS_LOOP_DESKTOP_H = 430;
/** Mobile CSS frame (source 720×750 → 480×500). */
export const STEPS_LOOP_MOBILE_W = 480;
export const STEPS_LOOP_MOBILE_H = 500;

/** Matches site `min-[672px]`. */
export const STEPS_LOOP_MOBILE_MEDIA = "(max-width: 671px)";

export type StepsLoopSources = {
  webmSrc: string;
  mp4Src: string;
  mobileWebmSrc: string;
  mobileMp4Src: string;
  posterSrc: string;
  mobilePosterSrc: string;
};

/** LNAW-159 — P1 three-steps packs under /media/loops/lna-steps-{fr|en}*. */
export function stepsLoopSources(locale: string): StepsLoopSources {
  const lang = locale === "fr" ? "fr" : "en";
  const base = `/media/loops/lna-steps-${lang}`;
  return {
    webmSrc: `${base}.webm`,
    mp4Src: `${base}.mp4`,
    mobileWebmSrc: `${base}-mobile.webm`,
    mobileMp4Src: `${base}-mobile.mp4`,
    posterSrc: `${base}-poster.webp`,
    mobilePosterSrc: `${base}-mobile-poster.webp`,
  };
}

export type StepsLoopVisualProps = {
  /** Override default howItWorks visual alt (e.g. About imageAlt). */
  ariaLabel?: string;
};

/**
 * LNAW-159 — pre-recorded three-steps loop (same pattern as HeroLoopVisual / LNAW-157).
 * preload=none until in view; mobile sources via media query; reduced-motion → poster.
 */
export function StepsLoopVisual({ ariaLabel }: StepsLoopVisualProps = {}) {
  const t = useTranslations("home.howItWorks.visual");
  const tLoop = useTranslations("common.productLoop");
  const locale = useLocale();
  const prefersReduced = useReducedMotion();
  const mounted = useHasMounted();
  const sources = stepsLoopSources(locale);
  const alt = ariaLabel ?? t("videoAlt");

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
    <picture data-steps-loop-poster>
      <source
        media={STEPS_LOOP_MOBILE_MEDIA}
        srcSet={sources.mobilePosterSrc}
        type="image/webp"
      />
      {}
      <img
        className="absolute inset-0 block size-full object-cover"
        src={sources.posterSrc}
        alt={alt}
        width={STEPS_LOOP_DESKTOP_W}
        height={STEPS_LOOP_DESKTOP_H}
      />
    </picture>
  );

  return (
    <figure
      ref={figureRef}
      data-steps-loop
      data-state={playing ? "playing" : "paused"}
      className={cn(
        "bg-gray-10 relative m-0 w-full overflow-hidden rounded-none",
        "aspect-[480/500] min-[672px]:aspect-[1360/430]"
      )}
    >
      {showPosterOnly ? (
        posterPicture
      ) : (
        <>
          <video
            ref={videoRef}
            className="absolute inset-0 block size-full object-cover"
            width={STEPS_LOOP_DESKTOP_W}
            height={STEPS_LOOP_DESKTOP_H}
            muted
            loop
            playsInline
            preload="none"
            poster={sources.posterSrc}
            aria-hidden="true"
            data-steps-loop-video
          >
            <source
              src={sources.mobileWebmSrc}
              type="video/webm"
              media={STEPS_LOOP_MOBILE_MEDIA}
            />
            <source
              src={sources.mobileMp4Src}
              type="video/mp4"
              media={STEPS_LOOP_MOBILE_MEDIA}
            />
            <source src={sources.webmSrc} type="video/webm" />
            <source src={sources.mp4Src} type="video/mp4" />
          </video>
          {awaitingFirstFrame ? (
            <div
              className="pointer-events-none absolute inset-0"
              aria-hidden="true"
              data-steps-loop-poster-pending
            >
              <picture>
                <source
                  media={STEPS_LOOP_MOBILE_MEDIA}
                  srcSet={sources.mobilePosterSrc}
                  type="image/webp"
                />
                {}
                <img
                  className="absolute inset-0 block size-full object-cover"
                  src={sources.posterSrc}
                  alt=""
                  width={STEPS_LOOP_DESKTOP_W}
                  height={STEPS_LOOP_DESKTOP_H}
                />
              </picture>
            </div>
          ) : null}
          {/* eslint-disable-next-line @next/next/no-img-element -- a11y alt carrier */}
          <img
            className="sr-only"
            src={sources.posterSrc}
            alt={alt}
            width={STEPS_LOOP_DESKTOP_W}
            height={STEPS_LOOP_DESKTOP_H}
            data-steps-loop-alt
          />
          <button
            type="button"
            data-steps-loop-pause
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
