"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useHasMounted } from "@/lib/use-has-mounted";

/** Intrinsic 2× frame size (CSS display: 938×588). */
export const HERO_LOOP_WIDTH = 1876;
export const HERO_LOOP_HEIGHT = 1176;

/** Matches site `min-[672px]` — mobile sources below this width. */
export const HERO_LOOP_MOBILE_MEDIA = "(max-width: 671px)";

export type HeroLoopSources = {
  webmSrc: string;
  mp4Src: string;
  mobileWebmSrc: string;
  mobileMp4Src: string;
  posterSrc: string;
};

/** LNAW-157 — locale packs under /media/lna-hero-loop-v3-{fr|en}.* (+ -mobile). */
export function heroLoopSources(locale: string): HeroLoopSources {
  const lang = locale === "fr" ? "fr" : "en";
  const base = `/media/lna-hero-loop-v3-${lang}`;
  return {
    webmSrc: `${base}.webm`,
    mp4Src: `${base}.mp4`,
    mobileWebmSrc: `${base}-mobile.webm`,
    mobileMp4Src: `${base}-mobile.mp4`,
    posterSrc: `${base}-poster.png`,
  };
}

/**
 * LNAW-157 — replace the HTML hero demo panel with a muted looping video.
 * preload=none until in view; mobile media query picks lighter encodes.
 * WCAG 2.2.2 pause control (clip > 5 s). prefers-reduced-motion → poster only.
 */
export function HeroLoopVisual() {
  const t = useTranslations("home.hero.visual");
  const tLoop = useTranslations("common.productLoop");
  const locale = useLocale();
  const prefersReduced = useReducedMotion();
  const mounted = useHasMounted();
  const sources = heroLoopSources(locale);

  const figureRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [playing, setPlaying] = useState(false);
  /** Poster covers the panel until the first play after deferred load. */
  const [awaitingFirstFrame, setAwaitingFirstFrame] = useState(true);

  // SSR + first paint: poster only (stable hydration). After mount, honour reduced motion.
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

  // Keep `playing` in sync via media events (not synchronous setState in effects).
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

    // Browsers require the muted *property* (not only the attribute) for scripted play.
    video.muted = true;
    video.defaultMuted = true;

    if (inView && !userPaused) {
      // preload="none" — only fetch bytes once the hero is on screen.
      if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
        video.load();
      }
      void video.play().catch(() => {
        /* autoplay blocked or media not ready — pause UI stays via events */
      });
      return;
    }

    try {
      video.pause();
    } catch {
      /* jsdom lacks HTMLMediaElement.pause */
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
        /* jsdom lacks HTMLMediaElement.pause */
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

  return (
    <figure
      ref={figureRef}
      data-hero-loop
      data-state={playing ? "playing" : "paused"}
      className="bg-gray-10 relative m-0 aspect-[938/588] w-full overflow-hidden rounded-none"
    >
      {showPosterOnly ? (
        // eslint-disable-next-line @next/next/no-img-element -- static poster for SSR / reduced motion
        <img
          className="absolute inset-0 block size-full object-cover"
          src={sources.posterSrc}
          alt={t("videoAlt")}
          width={HERO_LOOP_WIDTH}
          height={HERO_LOOP_HEIGHT}
          data-hero-loop-poster
        />
      ) : (
        <>
          <video
            ref={videoRef}
            className="absolute inset-0 block size-full object-cover"
            width={HERO_LOOP_WIDTH}
            height={HERO_LOOP_HEIGHT}
            muted
            loop
            playsInline
            preload="none"
            poster={sources.posterSrc}
            aria-hidden="true"
            data-hero-loop-video
          >
            {/* Mobile first — lighter encodes selected by viewport media query. */}
            <source
              src={sources.mobileWebmSrc}
              type="video/webm"
              media={HERO_LOOP_MOBILE_MEDIA}
            />
            <source
              src={sources.mobileMp4Src}
              type="video/mp4"
              media={HERO_LOOP_MOBILE_MEDIA}
            />
            <source src={sources.webmSrc} type="video/webm" />
            <source src={sources.mp4Src} type="video/mp4" />
          </video>
          {awaitingFirstFrame ? (
            // eslint-disable-next-line @next/next/no-img-element -- covers panel until deferred load plays
            <img
              className="pointer-events-none absolute inset-0 block size-full object-cover"
              src={sources.posterSrc}
              alt=""
              width={HERO_LOOP_WIDTH}
              height={HERO_LOOP_HEIGHT}
              data-hero-loop-poster-pending
              aria-hidden="true"
            />
          ) : null}
          {/* Fallback description for AT; visually covered by the video when playing. */}
          {/* eslint-disable-next-line @next/next/no-img-element -- a11y alt carrier */}
          <img
            className="sr-only"
            src={sources.posterSrc}
            alt={t("videoAlt")}
            width={HERO_LOOP_WIDTH}
            height={HERO_LOOP_HEIGHT}
            data-hero-loop-alt
          />
          <button
            type="button"
            data-hero-loop-pause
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
