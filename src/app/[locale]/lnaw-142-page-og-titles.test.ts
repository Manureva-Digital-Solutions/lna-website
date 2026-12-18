import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { pageOpenGraph, pageShareMeta } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

const pages = ["features", "pricing", "about", "contact"] as const;

describe("LNAW-142 page-specific og:title", () => {
  it("keeps og:url while adding title and description", () => {
    expect(
      pageShareMeta("fr", "/features", {
        title: "Fonctionnalités LNA",
        description: "Desc FR",
      })
    ).toEqual({
      openGraph: {
        ...pageOpenGraph("fr", "/features"),
        title: "Fonctionnalités LNA",
        description: "Desc FR",
      },
      twitter: {
        card: "summary_large_image",
        title: "Fonctionnalités LNA",
        description: "Desc FR",
        images: ["/brand/og-fr-1200x630.png"],
      },
    });
    expect(pageOpenGraph("en", "/pricing").url).toBe(`${SITE_URL}/en/pricing`);
  });

  it("wires pageShareMeta from seo.* keys on Features, Pricing, About, Contact", () => {
    const seo = read("src/lib/seo.ts");
    expect(seo).toMatch(/twitter:\s*\{/);
    expect(seo).toMatch(/title:\s*meta\.title/);
    expect(seo).toMatch(/description:\s*meta\.description/);

    for (const slug of pages) {
      const src = read(`src/app/[locale]/${slug}/page.tsx`);
      expect(src, slug).toMatch(/pageShareMeta\(/);
      expect(src, slug).toMatch(new RegExp(`seo\\.${slug}`));
    }
  });

  it("wires pageShareMeta on legal pages so they keep a share image", () => {
    for (const slug of [
      "privacy",
      "terms",
      "legal-notice",
      "security",
      "dpa",
      "sub-processors",
    ]) {
      const src = read(`src/app/[locale]/${slug}/page.tsx`);
      expect(src, slug).toMatch(/pageShareMeta\(/);
    }
  });
});
