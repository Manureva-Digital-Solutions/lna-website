import { readFileSync } from "node:fs";
import { join } from "node:path";
import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { BenefitBands } from "@/components/landing/BenefitBands";
import { renderWithIntl } from "@/test/render";
import en from "../../../messages/en.json";

vi.mock("framer-motion", async () => {
  const actual =
    await vi.importActual<typeof import("framer-motion")>("framer-motion");
  return {
    ...actual,
    useReducedMotion: () => true,
  };
});

describe("BenefitBands", () => {
  it("renders both feature tiles with P4/P3 loops and video alts", () => {
    const { container } = renderWithIntl(<BenefitBands />);

    expect(
      screen.getByRole("heading", { name: en.home.bands.template.heading })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: en.home.bands.mixed.heading })
    ).toBeInTheDocument();
    expect(
      container.querySelector('[data-tile-loop="your-template"]')
    ).not.toBeNull();
    expect(
      container.querySelector('[data-tile-loop="mixed-batch"]')
    ).not.toBeNull();
    expect(
      screen.getByAltText(en.home.bands.template.videoAlt)
    ).toBeInTheDocument();
    expect(
      screen.getByAltText(en.home.bands.mixed.videoAlt)
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/Same illustrative sheet as the hero/i)
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(/Sample filenames for the hero demo/i)
    ).not.toBeInTheDocument();
  });

  it("exposes Try it as a text link, not a ghost button", () => {
    renderWithIntl(<BenefitBands />);

    const link = screen.getByRole("link", { name: /Start free/i });
    expect(link.tagName).toBe("A");
    expect(link).not.toHaveAttribute("data-slot", "button");
    expect(link.className).toMatch(/hover:underline/);
  });

  it("keeps fields and export stages aligned with tiles (no mobile -mx bleed)", () => {
    const { container } = renderWithIntl(<BenefitBands />);
    const fieldsStage = container.querySelector("[data-fields-stage]");
    const exportStage = container
      .querySelector("[data-export-gate]")
      ?.closest(".bg-gray-10");
    expect(fieldsStage).toBeTruthy();
    expect(exportStage).toBeTruthy();
    expect(fieldsStage!.className).not.toMatch(/-mx-4/);
    expect(exportStage!.className).not.toMatch(/-mx-4/);
    expect(
      fieldsStage!.querySelector("[data-before-after-loop]")
    ).not.toBeNull();
  });

  it("uses P3/P4 tile loops instead of a cropped md:h-[330px] HTML stage", () => {
    const src = readFileSync(
      join(process.cwd(), "src/components/landing/BenefitBands.tsx"),
      "utf8"
    );
    expect(src).toMatch(/YourTemplateLoopVisual/);
    expect(src).toMatch(/MixedBatchLoopVisual/);
    expect(src).not.toMatch(/md:h-\[330px\]/);
    expect(src).not.toMatch(/BeforeAfterExcel|RoleClassification/);
  });
});
