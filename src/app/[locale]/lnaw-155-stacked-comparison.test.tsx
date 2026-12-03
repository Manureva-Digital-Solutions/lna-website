import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { screen } from "@testing-library/react";
import { PricingContent } from "./pricing/pricing-content";
import { renderWithIntl } from "@/test/render";
import en from "../../../messages/en.json";

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

/**
 * LNAW-155 — under 672px, comparison tables use a stacked variant instead of a
 * clipped wide scrollport (page overflow already fixed in LNAW-115).
 */
describe("LNAW-155 stacked comparison under 672px", () => {
  it("features page ships stacked + table with 672px visibility split", () => {
    const features = read("src/app/[locale]/features/page.tsx");
    expect(features).toMatch(/LNAW-155/);
    expect(features).toContain("data-features-comparison-stacked");
    expect(features).toContain("data-features-comparison-table");
    expect(features).toMatch(
      /data-features-comparison-stacked[\s\S]*?min-\[672px\]:hidden/
    );
    expect(features).toMatch(
      /data-features-comparison-table[\s\S]*?hidden[\s\S]*?min-\[672px\]:block/
    );
    expect(features).not.toMatch(/min-w-\[36rem\]|min-w-\[576px\]/);
  });

  it("pricing ships one stacked block per plan below 672px", () => {
    const pricing = read("src/app/[locale]/pricing/pricing-content.tsx");
    expect(pricing).toMatch(/LNAW-155/);
    expect(pricing).toContain("data-pricing-comparison-stacked");
    expect(pricing).toContain("data-pricing-comparison-table");
    expect(pricing).not.toContain("min-w-[640px]");

    const { container } = renderWithIntl(<PricingContent />);
    const stacked = container.querySelector(
      "[data-pricing-comparison-stacked]"
    );
    expect(stacked).toBeTruthy();
    expect(stacked?.className).toMatch(/min-\[672px\]:hidden/);

    for (const label of [
      en.pricing.comparison.headerStarter,
      en.pricing.comparison.headerProfessional,
      en.pricing.comparison.headerHigh,
      en.pricing.comparison.headerEnterprise,
    ]) {
      expect(
        screen.getAllByRole("heading", { level: 3, name: label }).length
      ).toBeGreaterThanOrEqual(1);
    }

    const table = container.querySelector("[data-pricing-comparison-table]");
    expect(table?.className).toMatch(/hidden/);
    expect(table?.className).toMatch(/min-\[672px\]:block/);
  });
});
