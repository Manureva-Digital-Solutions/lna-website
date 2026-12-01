import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { PRODUCT_LOOP_IDS } from "@/components/media/ProductLoop";

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), "utf8");
const MAX_BYTES = 2.5 * 1024 * 1024;

/**
 * LNAW-140 — ProductLoop component + six FR/EN animation loops under
 * public/animations/{fr,en}/. Does not wire Features/home consumers yet.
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

  it("keeps features-video.test.ts forbidding YouTube and VideoEmbed", () => {
    const guard = read("src/app/[locale]/features/features-video.test.ts");
    expect(guard).toMatch(/VideoEmbed/);
    expect(guard).toMatch(/dQw4w9WgXcQ|youtube\.com/);
    const page = read("src/app/[locale]/features/page.tsx");
    expect(page).not.toMatch(/VideoEmbed/);
    expect(page).not.toMatch(/youtube\.com|dQw4w9WgXcQ/);
  });
});
