import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { pageAlternates, pageOpenGraph, pageUrl } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

function listPageFiles(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const abs = join(dir, name);
    if (statSync(abs).isDirectory()) out.push(...listPageFiles(abs));
    else if (name === "page.tsx") out.push(abs);
  }
  return out;
}

describe("LNAW-110 hreflang + og:url", () => {
  it("builds self-referential canonical, hreflang, and og:url per path", () => {
    expect(pageUrl("fr", "/pricing")).toBe(`${SITE_URL}/fr/pricing`);
    expect(pageUrl("en")).toBe(`${SITE_URL}/en`);

    const alt = pageAlternates("en", "/features");
    expect(alt.canonical).toBe(`${SITE_URL}/en/features`);
    expect(alt.languages.fr).toBe(`${SITE_URL}/fr/features`);
    expect(alt.languages.en).toBe(`${SITE_URL}/en/features`);
    expect(alt.languages["x-default"]).toBe(`${SITE_URL}/fr/features`);

    expect(pageOpenGraph("fr", "/about")).toEqual({
      url: `${SITE_URL}/fr/about`,
      locale: "fr_FR",
      images: [
        {
          url: "/brand/og-fr-1200x630.png",
          width: 1200,
          height: 630,
        },
      ],
    });
  });

  it("sets og:url + hreflang on locale layout (home)", () => {
    const layout = read("src/app/[locale]/layout.tsx");
    expect(layout).toMatch(/pageAlternates\(locale\)/);
    expect(layout).toMatch(/pageOpenGraph\(locale\)/);
    expect(layout).toMatch(/openGraph:\s*\{/);
  });

  it("sets pageAlternates + pageOpenGraph/url on every public localized page", () => {
    const pagesRoot = join(root, "src/app/[locale]");
    const pages = listPageFiles(pagesRoot).filter(
      (abs) => !abs.includes("/design-system/")
    );

    for (const abs of pages) {
      const rel = abs.slice(root.length + 1);
      const src = readFileSync(abs, "utf8");
      // Home has no page-level generateMetadata — layout covers it.
      if (rel.endsWith("[locale]/page.tsx")) {
        expect(src, rel).not.toMatch(/generateMetadata/);
        continue;
      }
      // LNAW-145 catch-all only calls notFound(); no SEO metadata of its own.
      if (rel.includes("/[...rest]/")) {
        expect(src, rel).toMatch(/notFound\(\)/);
        continue;
      }
      // LNAW-170 — French-only guide: self-canonical, no hreflang languages.
      if (rel.includes("/comparatif-assurance-emprunteur-excel/")) {
        expect(src, rel).toMatch(/pageCanonicalOnly\(/);
        expect(src, rel).not.toMatch(/pageAlternates\(/);
        expect(src, rel).toMatch(/pageOpenGraph\(|pageShareMeta\(|pageUrl\(/);
        continue;
      }
      expect(src, rel).toMatch(/pageAlternates\(/);
      expect(src, rel).toMatch(/pageOpenGraph\(|pageShareMeta\(|pageUrl\(/);
    }
  });
});
