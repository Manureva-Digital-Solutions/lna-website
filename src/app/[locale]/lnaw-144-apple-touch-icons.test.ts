import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const root = process.cwd();
const pub = (...parts: string[]) => join(root, "public", ...parts);
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

describe("LNAW-144 Repère favicon, apple-touch and PWA icons", () => {
  it("ships favicon.svg (Repère picto) and favicon.ico under public/", () => {
    expect(existsSync(pub("favicon.svg"))).toBe(true);
    expect(existsSync(pub("favicon.ico"))).toBe(true);
    const svg = read("public/favicon.svg");
    expect(svg).toMatch(/viewBox="0 0 32 32"/);
    // Old document-to-arrow favicon must be gone.
    expect(svg).not.toMatch(/document à flèche|stroke="#2563EB"/);
    expect(svg).toMatch(/#14366F/);
  });

  it("ships 180 / 192 / 512 / maskable PNGs under public/", async () => {
    const files: Array<{ path: string; size: number }> = [
      { path: "apple-touch-icon.png", size: 180 },
      { path: "apple-touch-icon-180x180.png", size: 180 },
      { path: "icon-192.png", size: 192 },
      { path: "icon-512.png", size: 512 },
      { path: "icon-512-maskable.png", size: 512 },
    ];
    for (const { path, size } of files) {
      const abs = pub(path);
      expect(existsSync(abs), path).toBe(true);
      const meta = await sharp(abs).metadata();
      expect(meta.width, path).toBe(size);
      expect(meta.height, path).toBe(size);
    }
  });

  it("points icons.apple at PNGs and declares favicon.svg + favicon.ico", () => {
    const layout = read("src/app/[locale]/layout.tsx");
    expect(layout).toMatch(/apple-touch-icon\.png/);
    expect(layout).toMatch(/apple-touch-icon-180x180\.png/);
    expect(layout).toMatch(/icon-192\.png/);
    expect(layout).toMatch(/icon-512\.png/);
    expect(layout).toMatch(/favicon\.svg/);
    expect(layout).toMatch(/favicon\.ico/);
    expect(layout).not.toMatch(/apple:\s*["']\/favicon\.svg["']/);
    // LNAW-167 — credentialed <link rel="manifest"> in <head> (not metadata.manifest).
    expect(layout).toMatch(/rel=["']manifest["']/);
    expect(layout).toMatch(/href=["']\/site\.webmanifest["']/);
    expect(layout).toMatch(/crossOrigin=["']use-credentials["']/);
  });

  it("declares 192, 512, and maskable 512 in site.webmanifest with navy theme", () => {
    const manifest = JSON.parse(read("public/site.webmanifest"));
    const bySrc = Object.fromEntries(
      manifest.icons.map((i: { src: string; purpose?: string }) => [i.src, i])
    );
    expect(bySrc["/icon-192.png"]).toBeTruthy();
    expect(bySrc["/icon-512.png"]).toBeTruthy();
    expect(bySrc["/icon-512-maskable.png"]).toBeTruthy();
    expect(bySrc["/icon-512-maskable.png"].purpose).toBe("maskable");
    expect(manifest.theme_color).toBe("#14366F");
    expect(manifest.background_color).toBe("#14366F");
  });
});
