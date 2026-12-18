import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

/**
 * LNAW-157 — homepage hero uses locale looping video (not HTML demo panel).
 */
describe("LNAW-157 hero loop video", () => {
  it("wires Hero to HeroLoopVisual without the old gray HTML demo chrome padding", () => {
    const hero = read("src/components/landing/Hero.tsx");
    expect(hero).toMatch(/HeroLoopVisual/);
    expect(hero).toMatch(/LNAW-157/);
    expect(hero).not.toMatch(/pt-5 sm:p-4 sm:pt-6 md:p-5 md:pt-7/);
    // Disclaimer is burned into the revised hero loops — no HTML caption under.
    expect(hero).not.toMatch(/t\("visual\.provenance"\)/);
  });

  it("defers media fetch, mobile source media query, and reduced-motion poster", () => {
    const src = read("src/components/landing/visuals/HeroLoopVisual.tsx");
    expect(src).toMatch(/heroLoopSources/);
    expect(src).toMatch(/IntersectionObserver/);
    expect(src).toMatch(/prefersReduced|useReducedMotion/);
    expect(src).toMatch(/data-hero-loop-pause/);
    expect(src).toMatch(/aria-hidden="true"/);
    expect(src).toMatch(/aspect-\[938\/588\]/);
    expect(src).toMatch(/preload="none"/);
    expect(src).toMatch(/HERO_LOOP_MOBILE_MEDIA/);
    expect(src).toMatch(/mobileWebmSrc|mobileMp4Src/);
    expect(src).toMatch(/video\.load\(/);
    // Sources mount only after in-view (QA: deferred downloading).
    expect(src).toMatch(/sourcesReady/);
    expect(src).toMatch(/data-hero-loop-sources/);
    expect(src).not.toMatch(/\bautoPlay\b/);
    expect(src).not.toMatch(/preload="auto"/);
    expect(src).not.toMatch(/DEMO_FILLED|HERO_LOOP_PHASE_MS|ExcelGrid/);
  });

  it("ships desktop media under 5 MB and mobile under 1.5 MB", () => {
    const maxDesktop = 5 * 1024 * 1024;
    const maxMobile = 1.5 * 1024 * 1024;
    for (const lang of ["fr", "en"] as const) {
      for (const ext of ["webm", "mp4"] as const) {
        const desktop = `public/media/lna-hero-loop-v3-${lang}.${ext}`;
        const mobile = `public/media/lna-hero-loop-v3-${lang}-mobile.${ext}`;
        expect(existsSync(join(root, desktop)), desktop).toBe(true);
        expect(existsSync(join(root, mobile)), mobile).toBe(true);
        expect(statSync(join(root, desktop)).size, desktop).toBeLessThan(
          maxDesktop
        );
        expect(statSync(join(root, mobile)).size, mobile).toBeLessThan(
          maxMobile
        );
      }
      const poster = `public/media/lna-hero-loop-v3-${lang}-poster.webp`;
      expect(existsSync(join(root, poster)), poster).toBe(true);
    }
  });
});
