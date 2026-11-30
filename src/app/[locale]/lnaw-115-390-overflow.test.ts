import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

function expectClasses(source: string, classes: string[]) {
  for (const cls of classes) {
    expect(source).toContain(cls);
  }
}

/**
 * LNAW-115 — no horizontal page overflow at 390px on home, about, pricing,
 * and features comparison. Locks containment + compact sheet contracts.
 */
describe("LNAW-115 390px overflow containment", () => {
  it("clips horizontal overflow on the document shell", () => {
    const layout = read("src/app/[locale]/layout.tsx");
    expect(layout).toMatch(/body className="overflow-x-clip"/);
    expect(layout).toMatch(/main[\s\S]*overflow-x-clip/);
  });

  it("keeps ExcelGrid from expanding flex/grid ancestors", () => {
    const grid = read("src/components/landing/visuals/ExcelGrid.tsx");
    expect(grid).toMatch(/LNAW-115/);
    expectClasses(grid, ["w-full", "min-w-0", "max-w-full"]);
  });

  it("uses compact sheets on home marketing visuals", () => {
    expect(
      read("src/components/landing/visuals/FilledComparisonSheet.tsx")
    ).toMatch(/\bcompact\b/);
    expect(read("src/components/landing/visuals/BeforeAfterExcel.tsx")).toMatch(
      /\bcompact\b/
    );
    const threeSteps = read(
      "src/components/landing/visuals/ThreeStepsVisuals.tsx"
    );
    expect(threeSteps).toMatch(/tHero\("visual\.provenance"\)/);
    expect(threeSteps).toMatch(
      /text-pretty break-words[\s\S]{0,40}tHero\("visual\.provenance"\)/
    );
  });

  it("contains pricing and features comparison scrollports", () => {
    const pricing = read("src/app/[locale]/pricing/pricing-content.tsx");
    expectClasses(pricing, ["min-w-0", "max-w-full", "overflow-x-auto"]);
    expect(pricing).toContain("min-w-[640px]");

    const features = read("src/app/[locale]/features/page.tsx");
    expectClasses(features, ["min-w-0", "max-w-full", "overflow-x-auto"]);
    expect(features).toContain("min-w-[36rem]");
    expect(features).toMatch(/flex-col[\s\S]*min-\[480px\]:flex-row/);
    expectClasses(features, ["h-auto", "w-full", "max-w-full"]);
  });
});
