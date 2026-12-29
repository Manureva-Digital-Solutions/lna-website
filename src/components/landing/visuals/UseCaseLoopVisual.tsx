"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useTranslations } from "next-intl";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useHasMounted } from "@/lib/use-has-mounted";
import {
  FR_USE_CASE_LOOPS,
  type FrUseCaseLoopId,
} from "@/components/media/fr-proof-media";

const SIZE = 1080;

/**
 * LNAW-189 — square FR use-case loop.
 * The poster holds a fixed 1:1 box; the <video> mounts only once the box nears
 * the viewport. SSR and prefers-reduced-motion keep the static poster.
 */
export function UseCaseLoopVisual({
  loop,
  alt,
  className,
}: {
  loop: FrUseCaseLoopId;
  alt: string;
  className?: string;
}) {
  const tLoop = useTranslations("common.productLoop");
  const prefersReduced = useReducedMotion();
  const mounted = useHasMounted();
  const { mp4Src, posterSrc } = FR_USE_CASE_LOOPS[loop];

  const figureRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(false);
  const [activated, setActivated] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [playing, setPlaying] = useState(false);

  const motionAllowed = mounted && prefersReduced !== true;
  const showVideo = motionAllowed && activated;

  useEffect(() => {
    const el = figureRef.current;
    if (!el || !motionAllowed) return;
    if (typeof IntersectionObserver === "undefined") {
      const id = requestAnimationFrame(() => {
        setInView(true);
        setActivated(true);
      });
      return () => cancelAnimationFrame(id);
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setActivated(true);
      },
      { rootMargin: "200px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [motionAllowed]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !showVideo) return;
    video.muted = true;
    video.defaultMuted = true;
    if (inView && !userPaused) {
      void Promise.resolve(video.play()).catch(() => {
        /* autoplay blocked: the poster stays visible */
      });
      return;
    }
    video.pause();
  }, [inView, userPaused, showVideo]);

  return (
    <figure
      ref={figureRef}
      data-use-case-loop={loop}
      data-state={showVideo && playing ? "playing" : "paused"}
      className={cn(
        "border-gray-20 bg-background relative m-0 aspect-square w-full max-w-full min-w-0 overflow-hidden rounded-none border shadow-none",
        className
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- static poster / reduced-motion fallback */}
      <img
        className="absolute inset-0 block size-full object-contain"
        src={posterSrc}
        alt={alt}
        width={SIZE}
        height={SIZE}
        loading="lazy"
        decoding="async"
        data-use-case-loop-poster
      />
      {showVideo ? (
        <>
          <video
            ref={videoRef}
            className="absolute inset-0 block size-full object-contain"
            width={SIZE}
            height={SIZE}
            muted
            loop
            autoPlay
            playsInline
            preload="metadata"
            poster={posterSrc}
            aria-hidden="true"
            tabIndex={-1}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            data-use-case-loop-video
          >
            <source src={mp4Src} type="video/mp4" />
          </video>
          <button
            type="button"
            data-use-case-loop-pause
            className={cn(
              "border-gray-30 bg-background text-foreground hover:bg-gray-20",
              "absolute right-3 bottom-2.5 z-10 grid size-8 place-items-center border",
              "focus-visible:outline-primary cursor-pointer rounded-none focus-visible:outline-2 focus-visible:outline-offset-1"
            )}
            aria-pressed={!playing}
            aria-label={playing ? tLoop("pause") : tLoop("play")}
            onClick={() => {
              if (playing) {
                setUserPaused(true);
                return;
              }
              setUserPaused(false);
              void Promise.resolve(videoRef.current?.play()).catch(() => {
                /* ignore */
              });
            }}
          >
            {playing ? (
              <Pause className="size-3.5" aria-hidden="true" />
            ) : (
              <Play className="size-3.5" aria-hidden="true" />
            )}
          </button>
        </>
      ) : null}
    </figure>
  );
}
