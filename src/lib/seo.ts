import { SITE_URL } from "@/lib/site";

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

/**
 * LNAW-110 — `og:url` for the current localized page.
 * Child routes must set this so they do not inherit the layout home URL.
 */
export function pageOpenGraph(locale: string, path = "") {
  return { url: pageUrl(locale, path) };
}

/**
 * LNAW-142 — page-specific `og:title` / `og:description` (and twitter),
 * while keeping `og:url` from `pageOpenGraph`. Does not set images.
 */
export function pageShareMeta(
  locale: string,
  path: string,
  meta: { title: string; description: string }
) {
  return {
    openGraph: {
      ...pageOpenGraph(locale, path),
      title: meta.title,
      description: meta.description,
    },
    twitter: {
      title: meta.title,
      description: meta.description,
    },
  };
}
