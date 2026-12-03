import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import { renderWithIntl } from "@/test/render";
import { FinalCta } from "@/components/landing/FinalCta";
import { Section } from "@/components/ui/section";

vi.mock("framer-motion", async () => {
  const actual =
    await vi.importActual<typeof import("framer-motion")>("framer-motion");
  return {
    ...actual,
    useReducedMotion: () => true,
  };
});

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

describe("LNAW-151 vertical rhythm", () => {
  it("defaults Section to Carbon 2.5rem / 4rem (not 64/96)", () => {
    const { container } = render(<Section />);
    const el = container.querySelector("section") as HTMLElement;
    expect(el.className).toMatch(/\bpy-10\b/);
    expect(el.className).toMatch(/\bmd:py-16\b/);
    expect(el.className).not.toMatch(/md:py-24/);
    expect(read("src/components/ui/section.tsx")).toMatch(/py-10 md:py-16/);
  });

  it("sets Final CTA padding-block 3rem/4rem and aligns CTA with body", () => {
    const { container } = renderWithIntl(<FinalCta />);
    const band = container.querySelector("[data-final-cta]") as HTMLElement;
    expect(band.className).toMatch(/pt-12!/);
    expect(band.className).toMatch(/pb-16!/);
    expect(band.className).not.toMatch(/md:pt-20/);
    expect(band.className).not.toMatch(/md:pb-24/);
    // Heading is above the body+CTA row so the button shares the paragraph row.
    const src = read("src/components/landing/FinalCta.tsx");
    expect(src).toMatch(/items-start/);
    expect(src).toMatch(/col-start-11/);
  });

  it("widens the home hero title column toward 32–36rem", () => {
    const src = read("src/components/landing/Hero.tsx");
    expect(src).toMatch(/min-\[1056px\]:col-span-6/);
    expect(src).toMatch(/max-w-\[36rem\]/);
    expect(src).not.toMatch(/min-\[1056px\]:col-span-5\b/);
    expect(src).not.toMatch(/max-w-\[460px\]/);
  });

  it("uses interior-hero tokens on features/pricing/about/blog/contact", () => {
    const pages = [
      "src/app/[locale]/features/page.tsx",
      "src/app/[locale]/pricing/page.tsx",
      "src/app/[locale]/about/page.tsx",
      "src/app/[locale]/blog/page.tsx",
      "src/app/[locale]/contact/page.tsx",
    ];
    for (const page of pages) {
      const src = read(page);
      expect(src).toMatch(/md:pt-16/);
      expect(src).not.toMatch(/md:pt-32/);
    }
    // Marketing bands no longer force 96px desktop padding.
    expect(read("src/app/[locale]/features/page.tsx")).not.toMatch(/md:py-24/);
    expect(read("src/app/[locale]/about/page.tsx")).not.toMatch(/md:py-24/);
  });

  it("does not reopen TrustSection gap before security (LNAW-113)", () => {
    const src = read("src/components/landing/TrustSection.tsx");
    expect(src).toMatch(/md:mt-24/);
  });
});
