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
  it("does not clip the document shell (overlays stay usable)", () => {
    const layout = read("src/app/[locale]/layout.tsx");
    expect(layout).not.toMatch(/body[^>]*overflow-x-clip/);
    expect(layout).not.toMatch(/main[\s\S]{0,120}overflow-x-clip/);
  });

  it("keeps ExcelGrid from expanding flex/grid ancestors", () => {
    const grid = read("src/components/landing/visuals/ExcelGrid.tsx");
    expect(grid).toMatch(/LNAW-115/);
    expectClasses(grid, ["w-full", "min-w-0", "max-w-full"]);
  });

  it("scopes marketing Excel compact to narrow screens; keeps titles", () => {
    const tileLoop = read("src/components/landing/visuals/TileLoopVisual.tsx");
    expect(tileLoop).toMatch(/aspect-\[32\/15\]/);
    expect(tileLoop).toMatch(/object-contain/);
    const beforeAfterLoop = read(
      "src/components/landing/visuals/BeforeAfterLoopVisual.tsx"
    );
    expect(beforeAfterLoop).toMatch(/aspect-\[480\/940\]/);
    expect(beforeAfterLoop).toMatch(/min-\[672px\]:aspect-\[920\/500\]/);
    const howItWorks = read("src/components/landing/HowItWorks.tsx");
    // Step titles/descriptions are in the loop video; HTML copy is sr-only only.
    expect(howItWorks).toMatch(/className="sr-only"/);
    expect(howItWorks).not.toMatch(/tHero\("visual\.provenance"\)/);
    const stepsLoop = read(
      "src/components/landing/visuals/StepsLoopVisual.tsx"
    );
    expect(stepsLoop).toMatch(/aspect-\[480\/500\]/);
    expect(stepsLoop).toMatch(/min-\[672px\]:aspect-\[1360\/430\]/);

    const grid = read("src/components/landing/visuals/ExcelGrid.tsx");
    expect(grid).toMatch(/compact\?: boolean \| "narrow"/);
    expect(grid).toMatch(/max-sm:table-fixed/);
    expect(grid).toMatch(/title=\{caption\}/);
    expect(grid).toMatch(/title=\{col\}/);
    expect(grid).toMatch(/title=\{row\.label\}/);
    expect(grid).toMatch(/title=\{value\}/);
  });

  it("scopes ExportHistory truncation to narrow screens and keeps titles", () => {
    const history = read(
      "src/components/landing/visuals/ExportHistoryVisual.tsx"
    );
    expect(history).toMatch(/title=\{user\}/);
    expect(history).toMatch(/title=\{row\.file\}/);
    expect(history).toMatch(/title=\{whenLabel\}/);
    expect(history).toMatch(/max-sm:table-fixed/);
    const truncates = history.match(/\b[\w:-]*truncate\b/g) ?? [];
    expect(truncates.length).toBeGreaterThan(0);
    expect(truncates.every((cls) => cls.startsWith("max-sm:"))).toBe(true);
  });

  it("contains pricing and features comparison (LNAW-155 stacked under 672)", () => {
    const pricing = read("src/app/[locale]/pricing/pricing-content.tsx");
    expect(pricing).toContain("data-pricing-comparison-stacked");
    expect(pricing).toContain("data-pricing-comparison-table");
    expect(pricing).toMatch(/min-\[672px\]:hidden/);
    expect(pricing).not.toContain("min-w-[640px]");
    expectClasses(pricing, ["min-w-0", "max-w-full"]);

    const features = read("src/app/[locale]/features/page.tsx");
    expect(features).toContain("data-features-comparison-stacked");
    expect(features).toContain("data-features-comparison-table");
    expect(features).not.toContain("min-w-[36rem]");
    expect(features).toMatch(/flex-col[\s\S]*min-\[480px\]:flex-row/);
    // Grid cells stay min-w-0; media sizing lives on ProductLoop (LNAW-140).
    expectClasses(features, ["min-w-0", "ProductLoop"]);
    const loop = read("src/components/media/ProductLoop.tsx");
    expectClasses(loop, ["h-auto", "w-full", "max-w-full"]);
  });
});
