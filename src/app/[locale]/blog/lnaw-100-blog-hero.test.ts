import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { getAllPosts, getPostBySlug } from "@/lib/blog";

const publicPath = (url: string) =>
  join(process.cwd(), "public", url.replace(/^\//, ""));

describe("LNAW-100 / LNAW-141 blog hero assets", () => {
  it("wires why-pdf listing/article/og images to distinct localized PNGs", () => {
    const why = getPostBySlug("why-pdf-to-excel-automation-matters", "en");
    expect(why?.image).toBe(
      "/illustrations/blog/en/blog-cover-pdf-to-excel.png"
    );
    expect(why?.articleImage).toBe(
      "/illustrations/blog/en/blog-cover-pdf-to-excel.png"
    );
    expect(why?.ogImage).toBe("/illustrations/og/en/og-pdf-to-excel.png");
    expect(existsSync(publicPath(why!.image!))).toBe(true);
    expect(existsSync(publicPath(why!.articleImage!))).toBe(true);
    expect(existsSync(publicPath(why!.ogImage!))).toBe(true);
  });

  it("ships localized cover and OG assets for both articles", () => {
    for (const locale of ["en", "fr"] as const) {
      for (const cover of [
        "blog-cover-five-signs",
        "blog-cover-pdf-to-excel",
      ] as const) {
        expect(
          existsSync(publicPath(`/illustrations/blog/${locale}/${cover}.png`))
        ).toBe(true);
      }
      for (const og of ["og-five-signs", "og-pdf-to-excel"] as const) {
        expect(
          existsSync(publicPath(`/illustrations/og/${locale}/${og}.png`))
        ).toBe(true);
      }
    }
  });

  it("resolves every blog listing image path under public/", () => {
    for (const locale of ["en", "fr"] as const) {
      const posts = getAllPosts(locale);
      expect(posts.length).toBeGreaterThan(0);

      for (const post of posts) {
        if (!post.image) continue;
        expect(
          existsSync(publicPath(post.image)),
          `missing listing image for ${locale}/${post.slug}: ${post.image}`
        ).toBe(true);
        if (post.articleImage) {
          expect(
            existsSync(publicPath(post.articleImage)),
            `missing articleImage for ${locale}/${post.slug}: ${post.articleImage}`
          ).toBe(true);
        }
        if (post.ogImage) {
          expect(
            existsSync(publicPath(post.ogImage)),
            `missing ogImage for ${locale}/${post.slug}: ${post.ogImage}`
          ).toBe(true);
        }
      }
    }
  });

  it("prefers ogImage over listing image in the blog detail metadata", () => {
    const page = readFileSync(
      join(process.cwd(), "src/app/[locale]/blog/[slug]/page.tsx"),
      "utf8"
    );
    expect(page).toMatch(/post\.ogImage \?\? post\.image/);
    expect(page).toMatch(/post\.articleImage/);
    expect(page).toMatch(/twitter:\s*\{/);
  });
});
