import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithIntl } from "@/test/render";
import { BenefitBands } from "@/components/landing/BenefitBands";
import { TrustSection } from "@/components/landing/TrustSection";
import { UseCases } from "@/components/landing/UseCases";
import { HowItWorks } from "@/components/landing/HowItWorks";
import en from "../../../messages/en.json";
import fr from "../../../messages/fr.json";

const read = (rel: string) => readFileSync(join(process.cwd(), rel), "utf8");

describe("LNAW-152 typography scale usage", () => {
  it("promotes fields/validation band titles to marketing h2 (not text-h3 28/36)", () => {
    renderWithIntl(<BenefitBands />);
    const fields = screen.getByRole("heading", {
      name: en.home.bands.fields.heading,
    });
    const validation = screen.getByRole("heading", {
      name: en.home.bands.validation.heading,
    });
    expect(fields.tagName).toBe("H2");
    expect(validation.tagName).toBe("H2");
    expect(fields.className).toMatch(/\btext-h2\b/);
    expect(validation.className).toMatch(/\btext-h2\b/);
    expect(fields.className).not.toMatch(/\btext-h3\b/);
    expect(validation.className).not.toMatch(/\btext-h3\b/);

    const src = read("src/components/landing/BenefitBands.tsx");
    expect(src).not.toMatch(/text-h3/);
  });

  it("keeps marketing card/step titles on text-tile (20/28) under h3", () => {
    renderWithIntl(<BenefitBands />);
    const tile = screen.getByRole("heading", {
      name: en.home.bands.template.heading,
    });
    expect(tile.tagName).toBe("H3");
    expect(tile.className).toMatch(/\btext-tile\b/);

    renderWithIntl(<UseCases />);
    const useCase = screen.getByRole("heading", {
      name: en.home.useCases.adp.title,
    });
    expect(useCase.tagName).toBe("H3");
    expect(useCase.className).toMatch(/\btext-tile\b/);

    renderWithIntl(<HowItWorks />);
    const step = screen.getByRole("heading", {
      level: 3,
      name: new RegExp(en.home.howItWorks.template.label),
    });
    expect(step.tagName).toBe("H3");
    expect(step.className).toMatch(/\btext-tile\b/);
  });

  it("gives Trust Light h2 full band width (≥40rem on desktop)", () => {
    renderWithIntl(<TrustSection />);
    const heading = screen.getByRole("heading", {
      level: 2,
      name: en.home.trust.heading,
    });
    expect(heading.className).toMatch(/min-\[1056px\]:min-w-\[40rem\]/);
    expect(heading.className).not.toMatch(/col-span-5/);

    renderWithIntl(<TrustSection />, { locale: "fr" });
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: fr.home.trust.heading,
      })
    ).toBeInTheDocument();
  });

  it("documents article 28/36 vs marketing tile 20/28 without retokenizing LNAW-83", () => {
    const css = read("src/app/globals.css");
    expect(css).toMatch(/--text-h3:\s*1\.75rem/);
    expect(css).toMatch(/--text-tile:\s*1\.25rem/);
    expect(css).toMatch(/\.text-article/);
    expect(css).toMatch(/font-weight:\s*300/); // h1/h2 Light unchanged

    const ds = read("src/app/[locale]/design-system/page.tsx");
    expect(ds).toMatch(/Marketing H3/);
    expect(ds).toMatch(/Article H2/);
    expect(ds).toMatch(/text-article/);

    const legal = read("src/components/legal/LegalDocument.tsx");
    expect(legal).toMatch(/prose-h2:text-\[1\.75rem\]/);
    expect(legal).toMatch(/prose-h2:font-normal/);
  });
});
