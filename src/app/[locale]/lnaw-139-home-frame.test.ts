import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

/**
 * LNAW-139 — BenefitBands section visual via HTML mocks (Gilbert HTML path),
 * not the Drive static frame. Copy only via messages/fr.json + en.json.
 */
describe("LNAW-139 home BenefitBands HTML overview", () => {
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

  it("extends BenefitBands with an HTML overview reusing homepage mocks", () => {
    const bands = read("src/components/landing/BenefitBands.tsx");
    expect(bands).not.toMatch(/frame-ce-que-vous-obtenez/);
    expect(bands).not.toMatch(/illustrations\/frames/);
    expect(bands).not.toMatch(/from \"next\/image\"/);
    expect(bands).toMatch(/overviewCaption/);
    expect(bands).toMatch(/BeforeAfterExcel/);
    expect(bands).toMatch(/RoleClassification/);
    expect(bands).toMatch(/FilledComparisonSheet/);
    expect(bands).toMatch(/ExportGate/);
    // Overview + tiles: BeforeAfterExcel and RoleClassification appear twice each
    expect(
      bands.match(/<BeforeAfterExcel\s*\/>/g)?.length
    ).toBeGreaterThanOrEqual(2);
    expect(
      bands.match(/<RoleClassification\s*\/>/g)?.length
    ).toBeGreaterThanOrEqual(2);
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

  it("routes overview caption through messages with no hardcoded UI copy in bands", () => {
    const en = JSON.parse(read("messages/en.json")) as {
      home: { bands: { overviewCaption: string; heading: string } };
    };
    const fr = JSON.parse(read("messages/fr.json")) as {
      home: { bands: { overviewCaption: string; heading: string } };
    };
    expect(en.home.bands.heading).toMatch(/What you get/i);
    expect(fr.home.bands.heading).toMatch(/Ce que vous obtenez/i);
    expect(en.home.bands.overviewCaption.length).toBeGreaterThan(20);
    expect(fr.home.bands.overviewCaption.length).toBeGreaterThan(20);

    const bands = read("src/components/landing/BenefitBands.tsx");
    // No English/French sentences hardcoded in the component body
    expect(bands).not.toMatch(/What you get/);
    expect(bands).not.toMatch(/Ce que vous obtenez/);
    expect(bands).not.toMatch(/Illustrative overview/);
    expect(bands).not.toMatch(/Aperçu illustratif/);
  });
});
