import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithIntl } from "@/test/render";
import en from "../../../messages/en.json";
import { HowItWorks } from "@/components/landing/HowItWorks";

vi.mock("framer-motion", async () => {
  const actual =
    await vi.importActual<typeof import("framer-motion")>("framer-motion");
  return {
    ...actual,
    useReducedMotion: () => true,
  };
});

describe("HowItWorks LNAW-159 wiring", () => {
  it("renders the section heading, sr-only SEO steps, and P1 steps loop", () => {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: (query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }),
    });

    renderWithIntl(<HowItWorks />);
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: en.home.howItWorks.heading,
      })
    ).toBeInTheDocument();
    // Titles/descriptions stay in the a11y tree (sr-only) but not as a second
    // on-screen column — revised loops burn them into the clip.
    const stepHeading = screen.getByRole("heading", {
      level: 3,
      name: new RegExp(en.home.howItWorks.template.label),
    });
    expect(stepHeading.closest("ol")).toHaveClass("sr-only");
    expect(
      screen.getByRole("img", { name: en.home.howItWorks.visual.videoAlt })
    ).toBeInTheDocument();
    expect(document.querySelector("#steps [data-steps-loop]")).not.toBeNull();
    expect(
      screen.queryByText(en.home.hero.visual.provenance)
    ).not.toBeInTheDocument();
  });
});
