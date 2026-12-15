import { existsSync } from "node:fs";
import { join } from "node:path";

/**
 * Features product screencast (45–60 s), self-hosted under /media/features/.
 * Drop-in pack: webm + mp4 + poster WebP (+ optional .vtt) per locale.
 */
export type FeaturesScreencastSources = {
  webmSrc: string;
  mp4Src: string;
  posterSrc: string;
  captionsSrc: string;
};

export function featuresScreencastSources(
  locale: string
): FeaturesScreencastSources {
  const lang = locale === "fr" ? "fr" : "en";
  const base = `/media/features/lna-product-screencast-${lang}`;
  return {
    webmSrc: `${base}.webm`,
    mp4Src: `${base}.mp4`,
    posterSrc: `${base}-poster.webp`,
    captionsSrc: `${base}.vtt`,
  };
}

function publicPath(urlPath: string): string {
  return join(process.cwd(), "public", urlPath.replace(/^\//, ""));
}

/** True when webm, mp4, and poster exist (captions optional until delivered). */
export function featuresScreencastReady(locale: string): boolean {
  const sources = featuresScreencastSources(locale);
  return [sources.webmSrc, sources.mp4Src, sources.posterSrc].every((src) =>
    existsSync(publicPath(src))
  );
}

export function featuresScreencastCaptionsReady(locale: string): boolean {
  return existsSync(publicPath(featuresScreencastSources(locale).captionsSrc));
}
