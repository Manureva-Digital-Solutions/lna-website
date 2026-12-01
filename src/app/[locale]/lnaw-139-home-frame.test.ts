import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

/**
 * LNAW-139 — Home BenefitBands Carbon frame « Ce que vous obtenez » FR/EN.
 * Static SVG+PNG first; product-loop wiring is LNAW-140.
 */
describe("LNAW-139 home frame Ce que vous obtenez", () => {
  it("ships SVG + PNG 1×/2× under public/illustrations/frames/{fr,en}/", () => {
    for (const locale of ["fr", "en"] as const) {
      const base = join(
        root,
        "public/illustrations/frames",
        locale,
        "frame-ce-que-vous-obtenez"
      );
      expect(existsSync(`${base}.svg`), `${locale}.svg`).toBe(true);
      expect(existsSync(`${base}.png`), `${locale}.png`).toBe(true);
      expect(existsSync(`${base}@2x.png`), `${locale}@2x.png`).toBe(true);
    }
  });

  it("wires locale PNG frame into BenefitBands without removing HTML tiles", () => {
    const bands = read("src/components/landing/BenefitBands.tsx");
    expect(bands).toMatch(/bandsFrameSrc|frame-ce-que-vous-obtenez\.png/);
    expect(bands).toMatch(/illustrations\/frames/);
    expect(bands).toMatch(/BeforeAfterExcel/);
    expect(bands).toMatch(/RoleClassification/);
    expect(bands).toMatch(/FilledComparisonSheet/);
    expect(bands).toMatch(/ExportGate/);
    expect(bands).toMatch(/width=\{1600\}/);
    expect(bands).toMatch(/height=\{1000\}/);
    expect(bands).toMatch(/rounded-none/);
  });

  it("keeps home composition: Hero + HowItWorks + BenefitBands; no Features reuse required", () => {
    const home = read("src/app/[locale]/page.tsx");
    expect(home).toMatch(/<Hero\s*\/>/);
    expect(home).toMatch(/<HowItWorks\s*\/>/);
    expect(home).toMatch(/<BenefitBands\s*\/>/);
    const features = read("src/app/[locale]/features/page.tsx");
    expect(features).not.toMatch(/frame-ce-que-vous-obtenez/);
  });

  it("keeps brand rules on frame SVGs and reuses home.bands.heading", () => {
    for (const locale of ["fr", "en"] as const) {
      const svg = read(
        `public/illustrations/frames/${locale}/frame-ce-que-vous-obtenez.svg`
      );
      expect(svg).toMatch(/#14366F/);
      expect(svg).not.toMatch(/\[REVIEW\]/);
      expect(svg).not.toMatch(/1\s*247|8\s*432|98[,.]7\s*%/);
    }
    const en = JSON.parse(read("messages/en.json")) as {
      home: { bands: { heading: string } };
    };
    const fr = JSON.parse(read("messages/fr.json")) as {
      home: { bands: { heading: string } };
    };
    expect(en.home.bands.heading).toMatch(/What you get/i);
    expect(fr.home.bands.heading).toMatch(/Ce que vous obtenez/i);
  });
});
