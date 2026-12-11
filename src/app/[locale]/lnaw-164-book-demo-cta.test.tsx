import { readFileSync } from "node:fs";
import { join } from "node:path";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { Hero } from "@/components/landing/Hero";
import { DemoRequestModal } from "@/components/forms/DemoRequestModal";
import { renderWithIntl } from "@/test/render";
import { appUrls } from "@/lib/app-urls";
import en from "../../../messages/en.json";
import fr from "../../../messages/fr.json";

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

beforeAll(() => {
  HTMLMediaElement.prototype.play = vi.fn(() => Promise.resolve());
  HTMLMediaElement.prototype.pause = vi.fn();
});

describe("LNAW-164 Book a Demo + Start Trial CTAs", () => {
  it("uses page-scoped FR/EN CTA keys (not common.*)", () => {
    expect(en.home.hero.ctaPrimary).toBe("Start Trial");
    expect(en.home.hero.ctaDemo).toBe("Book a Demo");
    expect(en.home.finalCta.cta).toBe("Start Trial");
    expect(en.home.finalCta.ctaDemo).toBe("Book a Demo");
    expect(en.features.hero.ctaTrial).toBe("Start Trial");
    expect(en.features.hero.ctaDemo).toBe("Book a Demo");
    expect(en.pricing.cta.buttonTrial).toBe("Start Trial");
    expect(en.pricing.cta.buttonDemo).toBe("Book a Demo");
    expect(en.pricing.cta.buttonSales).toBe("Contact Sales");

    expect(fr.home.hero.ctaPrimary).toBe("Démarrer l'essai");
    expect(fr.home.hero.ctaDemo).toBe("Réserver une démo");
    expect(fr.home.finalCta.cta).toBe("Démarrer l'essai");
    expect(fr.home.finalCta.ctaDemo).toBe("Réserver une démo");
    expect(fr.features.hero.ctaTrial).toBe("Démarrer l'essai");
    expect(fr.features.hero.ctaDemo).toBe("Réserver une démo");
    expect(fr.pricing.cta.buttonTrial).toBe("Démarrer l'essai");
    expect(fr.pricing.cta.buttonDemo).toBe("Réserver une démo");

    expect(en.common).not.toHaveProperty("startTrial");
    expect(en.common).not.toHaveProperty("bookDemo");
    expect(fr.common).not.toHaveProperty("startTrial");
    expect(fr.common).not.toHaveProperty("bookDemo");
  });

  it("wires DemoModalTrigger on Home, Features and Pricing", () => {
    expect(read("src/components/landing/Hero.tsx")).toMatch(/DemoModalTrigger/);
    expect(read("src/components/landing/FinalCta.tsx")).toMatch(
      /DemoModalTrigger/
    );
    expect(read("src/app/[locale]/features/page.tsx")).toMatch(
      /DemoModalTrigger/
    );
    expect(read("src/app/[locale]/pricing/pricing-content.tsx")).toMatch(
      /DemoModalTrigger/
    );
    expect(read("src/components/forms/DemoModalTrigger.tsx")).toMatch(
      /openDemoModal/
    );
  });

  it("shows Start Trial + Book a Demo on the homepage hero and opens the modal", async () => {
    const user = userEvent.setup();
    renderWithIntl(
      <>
        <Hero />
        <DemoRequestModal />
      </>
    );

    const trial = screen.getByRole("link", { name: en.home.hero.ctaPrimary });
    expect(trial).toHaveAttribute("href", appUrls.register);

    const demo = screen.getByRole("button", { name: en.home.hero.ctaDemo });
    await user.click(demo);
    expect(
      screen.getByRole("dialog", { name: en.demoForm.heading })
    ).toBeInTheDocument();
  });

  it("closes the demo modal on Escape and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    renderWithIntl(
      <>
        <Hero />
        <DemoRequestModal />
      </>
    );

    const demo = screen.getByRole("button", { name: en.home.hero.ctaDemo });
    await user.click(demo);

    const dialog = screen.getByRole("dialog", { name: en.demoForm.heading });
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveClass("max-h-[calc(100dvh-2rem)]");
    expect(dialog).toHaveClass("overflow-y-auto");

    await waitFor(() => {
      expect(dialog.contains(document.activeElement)).toBe(true);
    });

    await user.keyboard("{Escape}");
    expect(
      screen.queryByRole("dialog", { name: en.demoForm.heading })
    ).not.toBeInTheDocument();

    await waitFor(() => {
      expect(document.activeElement).toBe(demo);
    });
  });
});
