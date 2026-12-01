import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { getPostBySlug } from "@/lib/blog";

const root = process.cwd();
const publicPath = (url: string) =>
  join(root, "public", url.replace(/^\//, ""));
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

const SLUGS = {
  five: "five-signs-you-need-document-automation",
  pdf: "why-pdf-to-excel-automation-matters",
} as const;

/**
 * LNAW-141 — distinct blog covers / heroes / OG images per article × locale.
 */
describe("LNAW-141 blog covers and OG images", () => {
  it("ships cover + OG PNG/SVG/@2x under blog/ and og/ for FR and EN", () => {
    for (const locale of ["fr", "en"] as const) {
      for (const cover of [
        "blog-cover-five-signs",
        "blog-cover-pdf-to-excel",
      ] as const) {
        const base = join(root, "public/illustrations/blog", locale, cover);
        expect(existsSync(`${base}.png`)).toBe(true);
        expect(existsSync(`${base}.svg`)).toBe(true);
        expect(existsSync(`${base}@2x.png`)).toBe(true);
      }
      for (const og of ["og-five-signs", "og-pdf-to-excel"] as const) {
        const base = join(root, "public/illustrations/og", locale, og);
        expect(existsSync(`${base}.png`)).toBe(true);
        expect(existsSync(`${base}.svg`)).toBe(true);
        expect(existsSync(`${base}@2x.png`)).toBe(true);
      }
    }
  });

  it("points all four MDX files at localized cover and OG paths", () => {
    const mdx = [
      "content/blog/five-signs-you-need-document-automation.mdx",
      "content/blog/why-pdf-to-excel-automation-matters.mdx",
      "content/blog/fr/five-signs-you-need-document-automation.mdx",
      "content/blog/fr/why-pdf-to-excel-automation-matters.mdx",
    ];
    for (const file of mdx) {
      const body = read(file);
      expect(body).not.toMatch(/hero-mockup\.svg/);
      expect(body).not.toMatch(/lna-blog-hero-1600x900/);
      expect(body).not.toMatch(/lna-blog-hero-og-1200x630/);
    }

    expect(read(mdx[0])).toMatch(
      /image:\s*"\/illustrations\/blog\/en\/blog-cover-five-signs\.png"/
    );
    expect(read(mdx[1])).toMatch(
      /ogImage:\s*"\/illustrations\/og\/en\/og-pdf-to-excel\.png"/
    );
    expect(read(mdx[2])).toMatch(
      /articleImage:\s*"\/illustrations\/blog\/fr\/blog-cover-five-signs\.png"/
    );
    expect(read(mdx[3])).toMatch(
      /ogImage:\s*"\/illustrations\/og\/fr\/og-pdf-to-excel\.png"/
    );
  });

  it("resolves distinct images per slug and locale via blog.ts", () => {
    const fiveEn = getPostBySlug(SLUGS.five, "en");
    const fiveFr = getPostBySlug(SLUGS.five, "fr");
    const pdfEn = getPostBySlug(SLUGS.pdf, "en");
    const pdfFr = getPostBySlug(SLUGS.pdf, "fr");

    expect(fiveEn?.image).toContain("blog-cover-five-signs");
    expect(pdfEn?.image).toContain("blog-cover-pdf-to-excel");
    expect(fiveEn?.image).not.toBe(pdfEn?.image);
    expect(fiveEn?.ogImage).not.toBe(fiveFr?.ogImage);
    expect(pdfEn?.ogImage).not.toBe(pdfFr?.ogImage);

    for (const post of [fiveEn, fiveFr, pdfEn, pdfFr]) {
      expect(existsSync(publicPath(post!.image!))).toBe(true);
      expect(existsSync(publicPath(post!.articleImage!))).toBe(true);
      expect(existsSync(publicPath(post!.ogImage!))).toBe(true);
    }
  });
});
