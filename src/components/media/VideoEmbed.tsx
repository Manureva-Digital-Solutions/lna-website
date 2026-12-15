"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Play } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { ANALYTICS_EVENTS, trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

export type VideoEmbedProps = {
  /**
   * YouTube id/url or a single direct media URL.
   * Prefer `webmSrc` + `mp4Src` for self-hosted packs.
   */
  src?: string;
  webmSrc?: string;
  mp4Src?: string;
  /** WebVTT captions (locale track). Mounted only after play. */
  captionsSrc?: string;
  captionsLang?: string;
  captionsLabel?: string;
  /** Poster/thumbnail. For YouTube, auto-generated if omitted. */
  poster?: string;
  title?: string;
  className?: string;
};

function getYouTubeId(src: string): string | null {
  if (/^[\w-]{11}$/.test(src)) return src;
  const match = src.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]{11})/
  );
  return match?.[1] ?? null;
}

/**
 * Click-to-play embed (Features screencast + legacy YouTube).
 * No autoplay; self-hosted media mounts only after play (no network fetch
 * before click). prefers-reduced-motion keeps the poster — play stays manual.
 */
export function VideoEmbed({
  src,
  webmSrc,
  mp4Src,
  captionsSrc,
  captionsLang = "en",
  captionsLabel = "Captions",
  poster,
  title = "Product demo video",
  className,
}: VideoEmbedProps) {
  const [playing, setPlaying] = useState(false);
  const [isNearViewport, setIsNearViewport] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hasTrackedPlay = useRef(false);
  const prefersReduced = useReducedMotion();

  const youtubeId = src ? getYouTubeId(src) : null;
  const isYouTube = youtubeId !== null;
  const selfHosted = Boolean(webmSrc || mp4Src || (src && !isYouTube));
  const primarySrc = mp4Src || (!isYouTube ? src : undefined);

  const thumbnailUrl =
    poster ||
    (isYouTube
      ? `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg`
      : undefined);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hasTrackedComplete = useRef(false);
  const handleTimeUpdate = useCallback(() => {
    const video = videoRef.current;
    if (!video || hasTrackedComplete.current || !video.duration) return;
    if (video.currentTime / video.duration > 0.9) {
      hasTrackedComplete.current = true;
      trackEvent(ANALYTICS_EVENTS.videoComplete, {
        video_title: title,
        video_url: primarySrc || src || webmSrc || "",
      });
    }
  }, [title, primarySrc, src, webmSrc]);

  function handlePlay() {
    // Reduced motion: never autoplay; click still starts on demand.
    setPlaying(true);
    if (!hasTrackedPlay.current) {
      hasTrackedPlay.current = true;
      trackEvent(ANALYTICS_EVENTS.videoPlay, {
        video_title: title,
        video_url: primarySrc || src || webmSrc || "",
      });
    }
  }

  const showPlayer = playing && isNearViewport;

  return (
    <div
      ref={containerRef}
      data-video-embed
      data-reduced-motion={prefersReduced ? "true" : "false"}
      className={cn(
        "border-border relative overflow-hidden rounded-none border bg-black shadow-none",
        className
      )}
      style={{ aspectRatio: "16 / 9" }}
    >
      {!playing ? (
        <button
          type="button"
          onClick={handlePlay}
          className="group focus-visible:outline-primary absolute inset-0 flex cursor-pointer items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2"
          aria-label={`Play ${title}`}
        >
          {thumbnailUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- poster until click (no media fetch)
            <img
              src={thumbnailUrl}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
              loading="lazy"
              data-video-embed-poster
            />
          ) : null}
          <div className="absolute inset-0 bg-black/30 transition-colors group-hover:bg-black/40" />
          <div className="bg-primary relative z-10 flex size-16 items-center justify-center rounded-none shadow-none transition-opacity group-hover:opacity-90 sm:size-20">
            <Play
              className="text-primary-foreground size-7 sm:size-9"
              fill="currentColor"
              aria-hidden="true"
            />
          </div>
        </button>
      ) : showPlayer ? (
        isYouTube ? (
          <iframe
            src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 h-full w-full"
          />
        ) : selfHosted ? (
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full"
            autoPlay
            controls
            playsInline
            preload="metadata"
            poster={poster}
            onTimeUpdate={handleTimeUpdate}
            data-video-embed-player
          >
            {webmSrc ? <source src={webmSrc} type="video/webm" /> : null}
            {mp4Src ? <source src={mp4Src} type="video/mp4" /> : null}
            {!webmSrc && !mp4Src && src ? (
              <source src={src} type="video/mp4" />
            ) : null}
            {captionsSrc ? (
              <track
                kind="captions"
                src={captionsSrc}
                srcLang={captionsLang}
                label={captionsLabel}
                default
              />
            ) : null}
          </video>
        ) : null
      ) : null}
    </div>
  );
}
