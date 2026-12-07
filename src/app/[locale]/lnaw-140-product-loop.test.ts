import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { PRODUCT_LOOP_IDS } from "@/components/media/ProductLoop";

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), "utf8");
const MAX_BYTES = 2.5 * 1024 * 1024;

/**
 * LNAW-140 — ProductLoop + six FR/EN loops, wired into Features mocks.
 * Home BenefitBands keeps HTML tiles (BeforeAfterExcel / RoleClassification);
 * the frame-ce-que-vous-obtenez pack ships but is not mounted there (avoids
 * duplicating the same story as a static loop above the tiles).
 */
describe("LNAW-140 product loop assets and guards", () => {
  it("ships mp4, webm, gif, and poster for all six loops in FR and EN", () => {
    for (const locale of ["fr", "en"] as const) {
      for (const loop of PRODUCT_LOOP_IDS) {
        const dir = join(root, "public/animations", locale);
        for (const file of [
          `${loop}.mp4`,
          `${loop}.webm`,
          `${loop}.gif`,
          `${loop}-poster.png`,
        ]) {
          const path = join(dir, file);
          expect(existsSync(path), `${locale}/${file}`).toBe(true);
          if (!file.endsWith(".png")) {
            expect(
              statSync(path).size,
              `${locale}/${file} under 2.5 MiB`
            ).toBeLessThanOrEqual(MAX_BYTES);
          }
        }
      }
    }
  });

  it("defines ProductLoop separately from VideoEmbed", () => {
    const loop = read("src/components/media/ProductLoop.tsx");
    const embed = read("src/components/media/VideoEmbed.tsx");
    expect(loop).toMatch(/export function ProductLoop/);
    expect(loop).toMatch(/muted/);
    expect(loop).toMatch(/autoPlay/);
    expect(loop).toMatch(/playsInline/);
    expect(loop).toMatch(/useReducedMotion/);
    expect(loop).toMatch(/type=\"video\/webm\"/);
    expect(loop).toMatch(/type=\"video\/mp4\"/);
    expect(loop).toMatch(/poster/);
    expect(loop).toMatch(/gifSrc/);
    expect(loop).not.toMatch(/youtube\.com|youtu\.be|dQw4w9WgXcQ/);
    expect(loop).not.toMatch(/export function VideoEmbed/);
    expect(embed).toMatch(/export function VideoEmbed/);
    expect(embed).not.toMatch(/ProductLoop/);
  });

  it("wires Features mocks through ProductLoop (no VideoEmbed / YouTube)", () => {
    const guard = read("src/app/[locale]/features/features-video.test.ts");
    expect(guard).toMatch(/VideoEmbed/);
    expect(guard).toMatch(/dQw4w9WgXcQ|youtube\.com/);
    const page = read("src/app/[locale]/features/page.tsx");
    expect(page).toMatch(/ProductLoop/);
    expect(page).toMatch(/productLoopSources/);
    expect(page).toMatch(/"library"/);
    expect(page).toMatch(/"extraction"/);
    expect(page).toMatch(/"mapping"/);
    expect(page).toMatch(/"export"/);
    expect(page).toMatch(/"access"/);
    expect(page).not.toMatch(/VideoEmbed/);
    expect(page).not.toMatch(/youtube\.com|dQw4w9WgXcQ/);
  });

  it("keeps BenefitBands on HTML tiles (no ProductLoop frame duplicate)", () => {
    const bands = read("src/components/landing/BenefitBands.tsx");
    expect(bands).toMatch(/BeforeAfterExcel/);
    expect(bands).toMatch(/RoleClassification/);
    expect(bands).not.toMatch(
      /ProductLoop|frame-ce-que-vous-obtenez|data-home-product-frame/
    );
    expect(bands).not.toMatch(/VideoEmbed|youtube\.com/);
  });
});
