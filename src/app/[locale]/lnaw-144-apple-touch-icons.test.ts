import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const root = process.cwd();
const pub = (...parts: string[]) => join(root, "public", ...parts);
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

describe("LNAW-144 apple-touch and PWA icons", () => {
  it("ships 180 / 192 / 512 PNGs under public/", async () => {
    const files: Array<{ path: string; size: number }> = [
      { path: "apple-touch-icon.png", size: 180 },
      { path: "apple-touch-icon-180x180.png", size: 180 },
      { path: "icon-192.png", size: 192 },
      { path: "icon-512.png", size: 512 },
    ];
    for (const { path, size } of files) {
      const abs = pub(path);
      expect(existsSync(abs), path).toBe(true);
      const meta = await sharp(abs).metadata();
      expect(meta.width, path).toBe(size);
      expect(meta.height, path).toBe(size);
    }
  });

  it("points icons.apple at PNGs and keeps favicon.svg + favicon.ico", () => {
    const layout = read("src/app/[locale]/layout.tsx");
    expect(layout).toMatch(/apple-touch-icon\.png/);
    expect(layout).toMatch(/apple-touch-icon-180x180\.png/);
    expect(layout).toMatch(/icon-192\.png/);
    expect(layout).toMatch(/icon-512\.png/);
    expect(layout).toMatch(/favicon\.svg/);
    expect(layout).toMatch(/favicon\.ico/);
    expect(layout).not.toMatch(/apple:\s*["']\/favicon\.svg["']/);
    expect(layout).toMatch(/manifest:\s*["']\/site\.webmanifest["']/);
  });

  it("declares 192 and 512 in site.webmanifest with navy theme", () => {
    const manifest = JSON.parse(read("public/site.webmanifest"));
    const srcs = manifest.icons.map((i: { src: string }) => i.src);
    expect(srcs).toEqual(
      expect.arrayContaining(["/icon-192.png", "/icon-512.png"])
    );
    expect(manifest.theme_color).toBe("#14366F");
    expect(manifest.background_color).toBe("#14366F");
  });
});
