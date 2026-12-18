import { localeOgImagePath } from "@/lib/og";
import { SITE_URL } from "@/lib/site";

export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

/**
 * Absolute URL for a localized route (no trailing slash except site root locale).
 */
export function pageUrl(locale: string, path = ""): string {
  const suffix = path === "/" ? "" : path;
  return `${SITE_URL}/${locale}${suffix}`;
}

/**
 * Self-referential canonical + hreflang for a single route.
 *
 * Why this exists: the locale layout cannot know the current path, so it emitted
 * `canonical: ${SITE_URL}/${locale}` for EVERY page. That told Google that
 * /fr/pricing, /fr/features and /fr/about were all duplicates of /fr, which
 * collapses every subpage into the home page and makes the sitemap entries
 * pointless. Each page must therefore declare its own alternates.
 *
 * `x-default` points at the primary locale (fr) so Google has an explicit
 * fallback for unmatched languages.
 */
export function pageAlternates(locale: string, path = "") {
  return {
    canonical: pageUrl(locale, path),
    languages: {
      fr: pageUrl("fr", path),
      en: pageUrl("en", path),
      "x-default": pageUrl("fr", path),
    },
  };
}

/**
 * LNAW-170 — self-canonical only (no hreflang) for French-only guide pages.
 */
export function pageCanonicalOnly(locale: string, path = "") {
  return {
    canonical: pageUrl(locale, path),
  };
}

/** Open Graph locale: `fr_FR` on /fr/*, `en_US` on /en/*. */
export function ogLocale(locale: string): "fr_FR" | "en_US" {
  return locale === "en" ? "en_US" : "fr_FR";
}

/** Locale-appropriate 1200×630 share card (LNAW-122 / LNAW-172). */
export function localeOgImage(locale: string) {
  return {
    url: localeOgImagePath(locale),
    width: OG_IMAGE_WIDTH,
    height: OG_IMAGE_HEIGHT,
  };
}

/**
 * LNAW-110 / LNAW-172 — `og:url`, `og:locale`, and locale `og:image`.
 * Child routes must set this so they do not inherit the layout home URL
 * (and so a child `openGraph` object does not drop the share image).
 */
export function pageOpenGraph(locale: string, path = "") {
  return {
    url: pageUrl(locale, path),
    locale: ogLocale(locale),
    images: [localeOgImage(locale)],
  };
}

/**
 * LNAW-142 / LNAW-172 — page-specific OG/Twitter title, description, url,
 * locale, large share image, and `twitter:card=summary_large_image`.
 */
export function pageShareMeta(
  locale: string,
  path: string,
  meta: { title: string; description: string }
) {
  const image = localeOgImagePath(locale);
  return {
    openGraph: {
      ...pageOpenGraph(locale, path),
      title: meta.title,
      description: meta.description,
    },
    twitter: {
      card: "summary_large_image" as const,
      title: meta.title,
      description: meta.description,
      images: [image],
    },
  };
}
