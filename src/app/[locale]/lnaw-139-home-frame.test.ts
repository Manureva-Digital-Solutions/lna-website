import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

/**
 * LNAW-139 — Gilbert HTML path: keep existing BenefitBands mocks (once each),
 * no Drive static frame, no duplicated overview.
 */
describe("LNAW-139 home BenefitBands HTML (no Drive frame)", () => {
  it("does not ship the Drive static frame assets", () => {
    expect(
      existsSync(
        join(
          root,
          "public/illustrations/frames/en/frame-ce-que-vous-obtenez.png"
        )
      )
    ).toBe(false);
    expect(
      existsSync(
        join(
          root,
          "public/illustrations/frames/fr/frame-ce-que-vous-obtenez.png"
        )
      )
    ).toBe(false);
  });

  it("keeps each homepage mock once — no duplicated overview", () => {
    const bands = read("src/components/landing/BenefitBands.tsx");
    expect(bands).not.toMatch(/frame-ce-que-vous-obtenez/);
    expect(bands).not.toMatch(/illustrations\/frames/);
    expect(bands).not.toMatch(/from \"next\/image\"/);
    expect(bands).not.toMatch(/overviewCaption/);
    expect(bands.match(/<BeforeAfterExcel\s*\/>/g)?.length).toBe(1);
    expect(bands.match(/<RoleClassification\s*\/>/g)?.length).toBe(1);
    expect(bands.match(/<FilledComparisonSheet\s*\/>/g)?.length).toBe(1);
    expect(bands.match(/<ExportGate\s*\/>/g)?.length).toBe(1);
  });

  it("keeps home composition and leaves Features Carbon mocks alone (LNAW-138)", () => {
    const home = read("src/app/[locale]/page.tsx");
    expect(home).toMatch(/<Hero\s*\/>/);
    expect(home).toMatch(/<HowItWorks\s*\/>/);
    expect(home).toMatch(/<BenefitBands\s*\/>/);
    const features = read("src/app/[locale]/features/page.tsx");
    expect(features).toMatch(/featureScreenshotSrc/);
    expect(features).not.toMatch(/frame-ce-que-vous-obtenez/);
  });

  it("keeps bands heading in messages only", () => {
    const en = JSON.parse(read("messages/en.json")) as {
      home: { bands: { heading: string; overviewCaption?: string } };
    };
    const fr = JSON.parse(read("messages/fr.json")) as {
      home: { bands: { heading: string; overviewCaption?: string } };
    };
    expect(en.home.bands.heading).toMatch(/What you get/i);
    expect(fr.home.bands.heading).toMatch(/Ce que vous obtenez/i);
    expect(en.home.bands.overviewCaption).toBeUndefined();
    expect(fr.home.bands.overviewCaption).toBeUndefined();
  });
});
