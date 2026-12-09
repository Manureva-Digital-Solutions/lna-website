"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useHasMounted } from "@/lib/use-has-mounted";

/** CSS frame (2× source 1280×600). Aspect 32/15. */
export const TILE_LOOP_W = 640;
export const TILE_LOOP_H = 300;

export type TileLoopPack = "mixed-batch" | "your-template";

export type TileLoopSources = {
  webmSrc: string;
  mp4Src: string;
  posterSrc: string;
};

/** LNAW-161 — P3/P4 packs under /media/loops/lna-{mixed-batch|your-template}-{fr|en}*. */
export function tileLoopSources(
  pack: TileLoopPack,
  locale: string
): TileLoopSources {
  const lang = locale === "fr" ? "fr" : "en";
  const base = `/media/loops/lna-${pack}-${lang}`;
  return {
    webmSrc: `${base}.webm`,
    mp4Src: `${base}.mp4`,
    posterSrc: `${base}-poster.webp`,
  };
}

type TileLoopVisualProps = {
  pack: TileLoopPack;
  videoAlt: string;
};

/**
 * Shared P3/P4 tile loop (LNAW-161). Same pattern as HeroLoopVisual without a
 * separate mobile cut — one encode at all breakpoints; fixed 32/15 aspect.
 */
function TileLoopVisual({ pack, videoAlt }: TileLoopVisualProps) {
  const tLoop = useTranslations("common.productLoop");
  const locale = useLocale();
  const prefersReduced = useReducedMotion();
  const mounted = useHasMounted();
  const sources = tileLoopSources(pack, locale);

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

  return (
    <figure
      ref={figureRef}
      data-tile-loop={pack}
      data-state={playing ? "playing" : "paused"}
      className={cn(
        "bg-gray-10 relative m-0 aspect-[32/15] w-full overflow-hidden rounded-none"
      )}
    >
      {showPosterOnly ? (
        // eslint-disable-next-line @next/next/no-img-element -- static poster
        <img
          className="absolute inset-0 block size-full object-contain"
          src={sources.posterSrc}
          alt={videoAlt}
          width={TILE_LOOP_W}
          height={TILE_LOOP_H}
          data-tile-loop-poster
        />
      ) : (
        <>
          <video
            ref={videoRef}
            className="absolute inset-0 block size-full object-contain"
            width={TILE_LOOP_W}
            height={TILE_LOOP_H}
            muted
            loop
            playsInline
            preload="none"
            poster={sources.posterSrc}
            aria-hidden="true"
            data-tile-loop-video
          >
            <source src={sources.webmSrc} type="video/webm" />
            <source src={sources.mp4Src} type="video/mp4" />
          </video>
          {awaitingFirstFrame ? (
            // eslint-disable-next-line @next/next/no-img-element -- pending cover
            <img
              className="pointer-events-none absolute inset-0 block size-full object-contain"
              src={sources.posterSrc}
              alt=""
              width={TILE_LOOP_W}
              height={TILE_LOOP_H}
              aria-hidden="true"
              data-tile-loop-poster-pending
            />
          ) : null}
          {/* eslint-disable-next-line @next/next/no-img-element -- a11y alt carrier */}
          <img
            className="sr-only"
            src={sources.posterSrc}
            alt={videoAlt}
            width={TILE_LOOP_W}
            height={TILE_LOOP_H}
            data-tile-loop-alt
          />
          <button
            type="button"
            data-tile-loop-pause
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

/** LNAW-161 P3 — mixed-batch classification loop. */
export function MixedBatchLoopVisual() {
  const t = useTranslations("home.bands.mixed");
  return <TileLoopVisual pack="mixed-batch" videoAlt={t("videoAlt")} />;
}

/** LNAW-161 P4 — your-template fill loop. */
export function YourTemplateLoopVisual() {
  const t = useTranslations("home.bands.template");
  return <TileLoopVisual pack="your-template" videoAlt={t("videoAlt")} />;
}
