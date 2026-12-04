import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const root = process.cwd();
const logoPath = join(root, "public/brand/logo-email.png");

/** Navy #14366F ≈ (20, 54, 111) */
function isNavy(r: number, g: number, b: number) {
  return (
    Math.abs(r - 20) < 12 && Math.abs(g - 54) < 12 && Math.abs(b - 111) < 12
  );
}

/**
 * LNAW-147 — replace public/brand/logo-email.png with Repère signature
 * (480×116, navy on white). Keep path referenced by transactional emails.
 */
describe("LNAW-147 Repère email logo", () => {
  it("ships logo-email.png at 480×116 with navy mark on white", async () => {
    expect(existsSync(logoPath)).toBe(true);
    const meta = await sharp(logoPath).metadata();
    expect(meta.width).toBe(480);
    expect(meta.height).toBe(116);
    expect(meta.hasAlpha).toBeFalsy();

    const { data, info } = await sharp(logoPath)
      .raw()
      .toBuffer({ resolveWithObject: true });
    let navy = 0;
    let white = 0;
    for (let i = 0; i < data.length; i += info.channels) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      if (isNavy(r, g, b)) navy++;
      else if (r > 250 && g > 250 && b > 250) white++;
    }
    expect(navy).toBeGreaterThan(500);
    expect(white).toBeGreaterThan(navy);
  });

  it("keeps transactional email shell pointing at /brand/logo-email.png", () => {
    const shell = readFileSync(
      join(root, "src/lib/transactional-email.ts"),
      "utf8"
    );
    expect(shell).toMatch(/logo-email\.png/);
    expect(shell).toMatch(/emailLogoUrl/);
    expect(shell).toMatch(/width="160"/);
    expect(shell).toMatch(/height="39"/);
  });

  it("is still required by the LNAW-129 keep-list", () => {
    const keep = readFileSync(
      join(root, "src/app/lnaw-129-unused-assets.test.ts"),
      "utf8"
    );
    expect(keep).toMatch(/brand\/logo-email\.png/);
  });
});
