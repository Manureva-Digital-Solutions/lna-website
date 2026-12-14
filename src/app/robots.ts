import type { MetadataRoute } from "next";
import { SITE_URL, isSiteIndexable } from "@/lib/site";

/** Read on each request so flipping SITE_INDEXABLE does not need a rebuild. */
export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  const sitemap = `${SITE_URL}/sitemap.xml`;

  if (!isSiteIndexable()) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
      sitemap,
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Internal surfaces only. Public pages, the feed, and legal PDFs stay crawlable.
      disallow: ["/api/", "/fr/design-system", "/en/design-system"],
    },
    sitemap,
  };
}
