import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { getAllPosts, getPostBySlug } from "@/lib/blog";

const publicPath = (url: string) =>
  join(process.cwd(), "public", url.replace(/^\//, ""));

const SHARED_LEGACY = [
  "/illustrations/hero-mockup.svg",
  "/illustrations/lna-blog-hero-1600x900.webp",
  "/illustrations/lna-blog-hero-og-1200x630.png",
];

describe("blog locale content (FR MDX + EN fallback)", () => {
  it("serves French card metadata and body for both posts", () => {
    const five = getPostBySlug("five-signs-you-need-document-automation", "fr");
    const why = getPostBySlug("why-pdf-to-excel-automation-matters", "fr");

    expect(five?.title).toBe(
      "5 signes que votre équipe a besoin d'automatiser ses documents"
    );
    expect(five?.seoTitle).toBe("5 signes : automatiser ses documents");
    expect(five?.category).toBe("Bonnes pratiques");
    expect(five?.image).toBe(
      "/illustrations/blog/fr/blog-cover-five-signs.png"
    );
    expect(five?.articleImage).toBe(
      "/illustrations/blog/fr/blog-cover-five-signs.png"
    );
    expect(five?.ogImage).toBe("/illustrations/og/fr/og-five-signs.png");
    expect(five?.content).toMatch(/L'automatisation documentaire/);

    expect(why?.title).toBe(
      "Pourquoi l'automatisation PDF vers Excel compte plus que jamais"
    );
    expect(why?.seoTitle).toBe("Pourquoi automatiser le PDF vers Excel");
    expect(why?.category).toBe("Perspectives sectorielles");
    expect(why?.image).toBe(
      "/illustrations/blog/fr/blog-cover-pdf-to-excel.png"
    );
    expect(why?.articleImage).toBe(
      "/illustrations/blog/fr/blog-cover-pdf-to-excel.png"
    );
    expect(why?.ogImage).toBe("/illustrations/og/fr/og-pdf-to-excel.png");
    expect(why?.content).toMatch(/coût caché de la saisie manuelle/);
  });

  it("uses distinct localized OG images per article (LNAW-141)", () => {
    const whyFr = getPostBySlug("why-pdf-to-excel-automation-matters", "fr");
    const whyEn = getPostBySlug("why-pdf-to-excel-automation-matters", "en");
    const fiveFr = getPostBySlug(
      "five-signs-you-need-document-automation",
      "fr"
    );
    const fiveEn = getPostBySlug(
      "five-signs-you-need-document-automation",
      "en"
    );

    expect(whyEn?.ogImage).toBe("/illustrations/og/en/og-pdf-to-excel.png");
    expect(whyFr?.ogImage).toBe("/illustrations/og/fr/og-pdf-to-excel.png");
    expect(fiveEn?.ogImage).toBe("/illustrations/og/en/og-five-signs.png");
    expect(fiveFr?.ogImage).toBe("/illustrations/og/fr/og-five-signs.png");

    expect(whyFr?.ogImage).not.toBe(whyEn?.ogImage);
    expect(fiveFr?.ogImage).not.toBe(fiveEn?.ogImage);
    expect(whyEn?.ogImage).not.toBe(fiveEn?.ogImage);

    for (const post of [whyFr, whyEn, fiveFr, fiveEn]) {
      expect(existsSync(publicPath(post!.ogImage!))).toBe(true);
      for (const legacy of SHARED_LEGACY) {
        expect(post!.image).not.toBe(legacy);
        expect(post!.articleImage).not.toBe(legacy);
        expect(post!.ogImage).not.toBe(legacy);
      }
    }
  });

  it("keeps English posts on localized blog covers when locale is en", () => {
    const five = getPostBySlug("five-signs-you-need-document-automation", "en");
    expect(five?.title).toBe("5 Signs Your Team Needs Document Automation");
    expect(five?.category).toBe("Best Practices");
    expect(five?.image).toBe(
      "/illustrations/blog/en/blog-cover-five-signs.png"
    );
    expect(five?.articleImage).toBe(
      "/illustrations/blog/en/blog-cover-five-signs.png"
    );
    expect(five?.ogImage).toBe("/illustrations/og/en/og-five-signs.png");
    expect(five?.content).toMatch(/Document automation isn't just/);
  });

  it("falls back to EN when a locale file is missing", () => {
    const post = getPostBySlug("five-signs-you-need-document-automation", "de");
    expect(post?.title).toBe("5 Signs Your Team Needs Document Automation");
    expect(post?.content).toMatch(/Document automation isn't just/);
  });

  it("lists the same slugs for FR and EN with localized titles", () => {
    const en = getAllPosts("en");
    const fr = getAllPosts("fr");
    expect(en.map((p) => p.slug).sort()).toEqual(fr.map((p) => p.slug).sort());
    expect(fr.map((p) => p.title)).toEqual([
      "5 signes que votre équipe a besoin d'automatiser ses documents",
      "Pourquoi l'automatisation PDF vers Excel compte plus que jamais",
    ]);
  });

  it("resolves FR listing images under public/", () => {
    for (const post of getAllPosts("fr")) {
      expect(post.image).toBeTruthy();
      expect(existsSync(publicPath(post.image!))).toBe(true);
    }
  });
});
