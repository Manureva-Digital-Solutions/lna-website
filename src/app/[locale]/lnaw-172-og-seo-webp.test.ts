import { describe, expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { getLegalPage } from "@/lib/legal";
import { getAllPosts } from "@/lib/blog";
import { getFrGuide } from "@/lib/guides";
import {
  ogLocale,
  pageCanonicalOnly,
  pageOpenGraph,
  pageShareMeta,
} from "@/lib/seo";
import { localeOgImagePath } from "@/lib/og";
import en from "../../../messages/en.json";
import fr from "../../../messages/fr.json";

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

const SHARE_PAGES = [
  "features",
  "pricing",
  "about",
  "contact",
  "blog",
  "privacy",
  "terms",
  "legal-notice",
  "security",
  "dpa",
  "sub-processors",
] as const;

const HERO_POSTERS = [
  "public/media/lna-hero-loop-v3-fr-poster.webp",
  "public/media/lna-hero-loop-v3-en-poster.webp",
] as const;

const FEATURE_SLOTS = [
  "library",
  "extraction",
  "mapping",
  "export",
  "access",
] as const;

function webpSize(abs: string): { width: number; height: number } {
  const buf = readFileSync(abs);
  expect(buf.subarray(0, 4).toString("ascii")).toBe("RIFF");
  expect(buf.subarray(8, 12).toString("ascii")).toBe("WEBP");
  // VP8X / VP8 / VP8L — Pillow writes VP8 (lossy) by default.
  if (buf.subarray(12, 16).toString("ascii") === "VP8X") {
    const width = 1 + buf.readUIntLE(24, 3);
    const height = 1 + buf.readUIntLE(27, 3);
    return { width, height };
  }
  if (buf.subarray(12, 16).toString("ascii") === "VP8L") {
    const bits = buf.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
  }
  // Lossy VP8 bitstream: width/height at bytes 26–29, 14-bit little-endian.
  const width = buf.readUInt16LE(26) & 0x3fff;
  const height = buf.readUInt16LE(28) & 0x3fff;
  return { width, height };
}

describe("LNAW-172 share images, og:locale, SEO lengths, WebP posters", () => {
  it("emits locale OG cards, og:locale, and summary_large_image", () => {
    expect(ogLocale("fr")).toBe("fr_FR");
    expect(ogLocale("en")).toBe("en_US");

    expect(pageOpenGraph("fr", "/features")).toMatchObject({
      locale: "fr_FR",
      images: [{ url: localeOgImagePath("fr"), width: 1200, height: 630 }],
    });
    expect(pageOpenGraph("en", "/pricing")).toMatchObject({
      locale: "en_US",
      images: [{ url: localeOgImagePath("en"), width: 1200, height: 630 }],
    });
    expect(
      pageCanonicalOnly("fr", "/comparatif-assurance-emprunteur-excel")
    ).toEqual({
      canonical: expect.stringContaining(
        "/fr/comparatif-assurance-emprunteur-excel"
      ),
    });

    const share = pageShareMeta("en", "/about", {
      title: "About LNA",
      description: "Desc EN",
    });
    expect(share.twitter.card).toBe("summary_large_image");
    expect(share.twitter.images).toEqual([localeOgImagePath("en")]);
    expect(share.openGraph.locale).toBe("en_US");
    expect(share.openGraph.title).toBe("About LNA");
  });

  it("wires pageShareMeta on every page that previously dropped og:image", () => {
    for (const slug of SHARE_PAGES) {
      const src = read(`src/app/[locale]/${slug}/page.tsx`);
      expect(src, slug).toMatch(/pageShareMeta\(/);
    }
    const layout = read("src/app/[locale]/layout.tsx");
    expect(layout).toMatch(/pageOpenGraph\(locale\)/);
    expect(layout).toMatch(/images:\s*\[ogImage\]/);
    const post = read("src/app/[locale]/blog/[slug]/page.tsx");
    expect(post).toMatch(/ogLocale\(locale\)/);
    expect(post).toMatch(/post\.ogImage \?\? post\.image/);
    expect(post).toMatch(/summary_large_image/);
    expect(post).toMatch(/post\.seoTitle \?\? post\.title/);
    expect(post).toMatch(/\{post\.title\}/);
    const guide = read(
      "src/app/[locale]/comparatif-assurance-emprunteur-excel/page.tsx"
    );
    expect(guide).toMatch(/pageShareMeta\(/);
    expect(guide).toMatch(/pageCanonicalOnly\(/);
  });

  it("keeps original blog headings while SEO titles stay ≤ 60", () => {
    const fiveFr = getAllPosts("fr").find(
      (post) => post.slug === "five-signs-you-need-document-automation"
    )!;
    const whyFr = getAllPosts("fr").find(
      (post) => post.slug === "why-pdf-to-excel-automation-matters"
    )!;
    const whyEn = getAllPosts("en").find(
      (post) => post.slug === "why-pdf-to-excel-automation-matters"
    )!;

    expect(fiveFr.title).toBe(
      "5 signes que votre équipe a besoin d'automatiser ses documents"
    );
    expect(whyFr.title).toBe(
      "Pourquoi l'automatisation PDF vers Excel compte plus que jamais"
    );
    expect(whyEn.title).toBe(
      "Why PDF to Excel Automation Matters More Than Ever"
    );
    expect(`${fiveFr.seoTitle} — LNA Blog`.length).toBeLessThanOrEqual(60);
    expect(`${whyFr.seoTitle} — LNA Blog`.length).toBeLessThanOrEqual(60);
    expect(`${whyEn.seoTitle} — LNA Blog`.length).toBeLessThanOrEqual(60);
  });

  it("keeps titles ≤ 60 and descriptions ≤ 160, still unique per locale", () => {
    for (const [locale, messages] of [
      ["fr", fr],
      ["en", en],
    ] as const) {
      const titles = new Set<string>();
      const entries: { path: string; title: string; description: string }[] = [
        {
          path: `/${locale}`,
          title: messages.seo.title,
          description: messages.seo.description,
        },
      ];
      for (const [key, value] of Object.entries(messages.seo)) {
        if (value && typeof value === "object" && "title" in value) {
          entries.push({
            path: `/${locale}/${key}`,
            title: value.title,
            description: value.description,
          });
        }
      }
      for (const slug of ["security", "dpa", "sub-processors"] as const) {
        const page = getLegalPage(slug, locale)!;
        entries.push({
          path: `/${locale}/${slug}`,
          title: page.metaTitle,
          description: page.metaDescription,
        });
      }
      for (const post of getAllPosts(locale)) {
        entries.push({
          path: `/${locale}/blog/${post.slug}`,
          title: `${post.seoTitle ?? post.title} — LNA Blog`,
          description: post.description,
        });
      }
      if (locale === "fr") {
        const guide = getFrGuide("comparatif-assurance-emprunteur-excel")!;
        entries.push({
          path: "/fr/comparatif-assurance-emprunteur-excel",
          title: guide.metaTitle,
          description: guide.metaDescription,
        });
      }

      for (const entry of entries) {
        expect(entry.title.length, `${entry.path} title`).toBeLessThanOrEqual(
          60
        );
        expect(
          entry.description.length,
          `${entry.path} description`
        ).toBeLessThanOrEqual(160);
        expect(titles.has(entry.title), `${entry.path} duplicate title`).toBe(
          false
        );
        titles.add(entry.title);
      }
    }
  });

  it("ships WebP posters at the original dimensions and drops the PNG files", () => {
    for (const rel of HERO_POSTERS) {
      const abs = join(root, rel);
      expect(existsSync(abs), rel).toBe(true);
      expect(existsSync(abs.replace(/\.webp$/, ".png")), rel).toBe(false);
      expect(webpSize(abs)).toEqual({ width: 1876, height: 1176 });
      expect(statSync(abs).size).toBeLessThan(140829);
    }
    for (const locale of ["fr", "en"] as const) {
      for (const slot of FEATURE_SLOTS) {
        const rel = `public/animations/${locale}/${slot}-poster.webp`;
        const abs = join(root, rel);
        expect(existsSync(abs), rel).toBe(true);
        expect(existsSync(abs.replace(/\.webp$/, ".png")), rel).toBe(false);
        expect(webpSize(abs)).toEqual({ width: 1280, height: 800 });
      }
    }

    expect(read("src/components/landing/visuals/HeroLoopVisual.tsx")).toMatch(
      /\$\{base\}-poster\.webp/
    );
    expect(read("src/components/media/product-loop-sources.ts")).toMatch(
      /\$\{base\}-poster\.webp/
    );
    const leftoverPng = readdirSync(join(root, "public/media")).filter((name) =>
      name.endsWith("-poster.png")
    );
    expect(leftoverPng).toEqual([]);
  });
});
