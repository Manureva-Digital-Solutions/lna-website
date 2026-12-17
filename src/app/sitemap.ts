import fs from "node:fs";
import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { getAllPosts } from "@/lib/blog";
import { lastModified } from "@/lib/lastmod";
import { SITE_URL } from "@/lib/site";

const BASE_URL = SITE_URL;

/**
 * Sitemap with fr/en alternates plus an explicit `x-default` of /fr.
 *
 * `lastModified` is the latest git commit that touched that page's source
 * (or the locale MDX file for a post), not one date shared by every URL.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const locales = routing.locales;

  const staticRoutes: Array<{ route: string; sources: string[] }> = [
    {
      route: "",
      sources: ["src/app/[locale]/page.tsx", "src/components/landing"],
    },
    {
      route: "/features",
      sources: ["src/app/[locale]/features/page.tsx"],
    },
    {
      route: "/pricing",
      sources: ["src/app/[locale]/pricing", "src/lib/pricing.ts"],
    },
    {
      route: "/about",
      sources: ["src/app/[locale]/about/page.tsx"],
    },
    {
      route: "/contact",
      sources: ["src/app/[locale]/contact"],
    },
    {
      route: "/blog",
      sources: ["src/app/[locale]/blog/page.tsx", "content/blog"],
    },
    {
      route: "/privacy",
      sources: ["src/app/[locale]/privacy/page.tsx"],
    },
    {
      route: "/terms",
      sources: ["src/app/[locale]/terms/page.tsx"],
    },
    {
      route: "/legal-notice",
      sources: ["src/app/[locale]/legal-notice/page.tsx"],
    },
    {
      route: "/security",
      sources: ["src/app/[locale]/security/page.tsx"],
    },
    {
      route: "/dpa",
      sources: ["src/app/[locale]/dpa/page.tsx"],
    },
    {
      route: "/sub-processors",
      sources: ["src/app/[locale]/sub-processors/page.tsx"],
    },
  ];

  const posts = getAllPosts();
  const entries: MetadataRoute.Sitemap = [];

  const languagesFor = (route: string) => ({
    ...Object.fromEntries(locales.map((l) => [l, `${BASE_URL}/${l}${route}`])),
    "x-default": `${BASE_URL}/${routing.defaultLocale}${route}`,
  });

  for (const { route, sources } of staticRoutes) {
    const modified = lastModified(sources);
    for (const locale of locales) {
      entries.push({
        url: `${BASE_URL}/${locale}${route}`,
        ...(modified ? { lastModified: modified } : {}),
        alternates: { languages: languagesFor(route) },
      });
    }
  }

  for (const post of posts) {
    for (const locale of locales) {
      const modified =
        lastModified([postSource(post.slug, locale)]) ??
        (post.date ? new Date(post.date) : null);
      entries.push({
        url: `${BASE_URL}/${locale}/blog/${post.slug}`,
        ...(modified ? { lastModified: modified } : {}),
        alternates: { languages: languagesFor(`/blog/${post.slug}`) },
      });
    }
  }

  // LNAW-170 — French-only ADP guide: one <loc>, no hreflang alternates.
  const guideRoute = "/comparatif-assurance-emprunteur-excel";
  const guideSources = [
    "src/app/[locale]/comparatif-assurance-emprunteur-excel/page.tsx",
    "content/guides/fr/comparatif-assurance-emprunteur-excel.md",
  ];
  const guideModified = lastModified(guideSources);
  entries.push({
    url: `${BASE_URL}/fr${guideRoute}`,
    ...(guideModified ? { lastModified: guideModified } : {}),
  });

  return entries;
}

function postSource(slug: string, locale: string): string {
  const localized = `content/blog/${locale}/${slug}.mdx`;
  if (locale !== "en" && fs.existsSync(localized)) return localized;
  return `content/blog/${slug}.mdx`;
}
