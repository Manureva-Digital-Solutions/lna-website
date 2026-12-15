import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Hero } from "@/components/landing/Hero";
import { FinalCta } from "@/components/landing/FinalCta";
import { BeforeAfterLoopVisual } from "@/components/landing/visuals/BeforeAfterLoopVisual";
import { Header } from "@/components/layout/header";
import { renderWithIntl } from "@/test/render";
import en from "../../../messages/en.json";

/**
 * LNAW-82 — lock responsive contracts from frozen ≤672 / ticket AC.
 * LNAW-124 — confidence/review grid contracts removed with the grid itself.
 * LNAW-160 — fields stage uses P2 before/after loop (not FilledComparisonSheet).
 */
describe("LNAW-82 responsive contracts", () => {
  it("makes the hero primary CTA full width below 672px", () => {
    renderWithIntl(<Hero />);
    const cta = screen.getByRole("link", {
      name: en.home.hero.ctaPrimary,
    });
    expect(cta).toHaveClass("w-full");
    expect(cta).toHaveClass("min-[672px]:w-auto");
    expect(cta).toHaveClass("shrink-0");
  });

  it("makes the closing CTA full width below 672px with frozen icon slot", () => {
    renderWithIntl(<FinalCta />);
    const cta = screen.getByRole("link", { name: en.home.finalCta.cta });
    expect(cta).toHaveClass("w-full");
    expect(cta).toHaveClass("min-[672px]:w-auto");
    expect(cta).toHaveClass("shrink-0");
    expect(cta).toHaveAttribute("data-icon", "inline-end");
    expect(cta).toHaveClass("pr-16");
    expect(cta).toHaveClass("pl-4");
  });

  it("keeps the fields before/after loop usable below 672px without review cues", () => {
    const { container } = renderWithIntl(<BeforeAfterLoopVisual />);
    expect(
      container.querySelector("[data-before-after-loop]")
    ).toBeInTheDocument();
    expect(container.querySelector("[data-before-after-loop]")).toHaveClass(
      "aspect-[480/940]"
    );
    expect(screen.queryByText(/\[REVIEW\]/)).not.toBeInTheDocument();
  });

  it("keeps FR | EN visible in the header (including ≤671)", () => {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      configurable: true,
      value: (query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
      }),
    });

    renderWithIntl(<Header />);
    const switcher = screen.getByRole("radiogroup", {
      name: en.languageSwitcher.label,
    });
    expect(switcher).toBeInTheDocument();
    expect(switcher.className).not.toMatch(/max-\[671px\]:hidden/);
    expect(
      screen.getByRole("radio", { name: en.languageSwitcher.fr })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("radio", { name: en.languageSwitcher.en })
    ).toBeInTheDocument();
  });
});
