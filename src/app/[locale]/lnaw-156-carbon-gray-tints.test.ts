import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

const OFF_CHARTE_HEX =
  /#(?:E5E7EB|111827|F5F5F5|19376D|e5e7eb|111827|f5f5f5|19376d|e8eef7|E8EEF7)\b/;

const TRANSLUCENT_PRIMARY_BG =
  /bg-primary\/(?:5|10|2)\b|bg-primary\/\[0\.0?2\]/;

/**
 * LNAW-156 — replace off-charte tints with Carbon grays / solid primary.
 * Rebased onto develop after LNAW-154/155 (incl. stacked comparison fills).
 * Excel greens (#217346 / sheet chrome) stay justified outside this lock.
 */
describe("LNAW-156 Carbon gray tints", () => {
  const marketingSources = [
    "src/app/[locale]/features/page.tsx",
    "src/app/[locale]/pricing/pricing-content.tsx",
    "src/app/[locale]/about/page.tsx",
    "src/app/[locale]/design-system/page.tsx",
    "src/components/landing/visuals/StepsLoopVisual.tsx",
    "src/components/landing/visuals/BeforeAfterLoopVisual.tsx",
    "src/components/landing/visuals/TileLoopVisual.tsx",
    "src/components/landing/visuals/HeroLoopVisual.tsx",
    "src/components/landing/HowItWorks.tsx",
    "src/components/landing/visuals/UseCaseBeforeAfter.tsx",
    "src/components/landing/Hero.tsx",
    "src/components/landing/BenefitBands.tsx",
    "src/components/landing/TrustSection.tsx",
  ];

  it("drops off-charte hex and translucent primary fills on marketing surfaces", () => {
    for (const rel of marketingSources) {
      const source = read(rel);
      expect(source, rel).not.toMatch(OFF_CHARTE_HEX);
      expect(source, rel).not.toMatch(TRANSLUCENT_PRIMARY_BG);
    }
  });

  it("uses Carbon tokens for steps section chrome (LNAW-159)", () => {
    // On-screen step cards removed (titles live in the loop); chrome is on the video shell.
    const how = read("src/components/landing/HowItWorks.tsx");
    expect(how).toMatch(/sr-only/);
    const loop = read("src/components/landing/visuals/StepsLoopVisual.tsx");
    expect(loop).toContain("bg-gray-10");
    expect(loop).toContain("border-gray-30");
  });

  it("keeps pricing savings badge on solid Carbon grays (LNAW-153)", () => {
    const pricing = read("src/app/[locale]/pricing/pricing-content.tsx");
    expect(pricing).toMatch(
      /data-billing-savings[\s\S]*?bg-gray-10[\s\S]*?border-gray-20/
    );
  });
});
