import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const root = process.cwd();
const pub = (...parts: string[]) => join(root, "public", ...parts);

/** Navy #14366F ≈ (20, 54, 111) */
function isNavy(r: number, g: number, b: number) {
  return Math.abs(r - 20) < 28 && Math.abs(g - 54) < 35 && b > r + 25;
}

describe("LNAW-148 Repère signature on home OG images", () => {
  it("keeps FR/EN OG at 1200×630 under 300 KB", async () => {
    for (const locale of ["fr", "en"] as const) {
      const abs = pub("brand", `og-${locale}-1200x630.png`);
      expect(existsSync(abs), abs).toBe(true);
      expect(statSync(abs).size).toBeLessThanOrEqual(300 * 1024);
      const meta = await sharp(abs).metadata();
      expect(meta.width).toBe(1200);
      expect(meta.height).toBe(630);
    }
  });

  it("places Repère lockup near top-left (~40px inset, ~48px tall)", async () => {
    for (const locale of ["fr", "en"] as const) {
      const abs = pub("brand", `og-${locale}-1200x630.png`);
      const { data, info } = await sharp(abs)
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });
      const { width, height, channels } = info;
      expect(width).toBe(1200);
      expect(height).toBe(630);

      let minX = width;
      let minY = height;
      let maxX = 0;
      let maxY = 0;
      let count = 0;
      for (let y = 0; y < 120; y++) {
        for (let x = 0; x < 280; x++) {
          const i = (y * width + x) * channels;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          if (isNavy(r, g, b)) {
            count++;
            minX = Math.min(minX, x);
            minY = Math.min(minY, y);
            maxX = Math.max(maxX, x);
            maxY = Math.max(maxY, y);
          }
        }
      }
      expect(count, `${locale} missing navy lockup`).toBeGreaterThan(50);
      expect(minX).toBeGreaterThanOrEqual(30);
      expect(minX).toBeLessThanOrEqual(55);
      expect(minY).toBeGreaterThanOrEqual(30);
      expect(minY).toBeLessThanOrEqual(55);
      const markH = maxY - minY + 1;
      expect(markH).toBeGreaterThanOrEqual(28);
      expect(markH).toBeLessThanOrEqual(55);
    }
  });

  it("does not resurrect og-default.svg", () => {
    expect(existsSync(pub("brand", "og-default.svg"))).toBe(false);
    const layout = readFileSync(
      join(root, "src/app/[locale]/layout.tsx"),
      "utf8"
    );
    expect(layout).not.toMatch(/og-default\.svg/);
  });
});
