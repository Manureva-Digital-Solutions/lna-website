/** Five Features product loops under public/animations/{fr,en}/ (LNAW-140). */
export const PRODUCT_LOOP_IDS = [
  "library",
  "extraction",
  "mapping",
  "export",
  "access",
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

/** Shared path helper — safe on server and client (not a client-only export). */
export function productLoopSources(
  locale: string,
  loop: ProductLoopId
): ProductLoopSources {
  const folder = locale === "fr" ? "fr" : "en";
  const base = `/animations/${folder}/${loop}`;
  return {
    webmSrc: `${base}.webm`,
    mp4Src: `${base}.mp4`,
    posterSrc: `${base}-poster.webp`,
    gifSrc: `${base}.gif`,
  };
}
