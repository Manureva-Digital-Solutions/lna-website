import { readFileSync } from "node:fs";
import { join } from "node:path";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { Hero } from "@/components/landing/Hero";
import { DemoRequestModal } from "@/components/forms/DemoRequestModal";
import { renderWithIntl } from "@/test/render";
import { navigationMocks } from "@/test/setup";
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
    expect(en.home.hero.ctaPrimary).toBe("Start free");
    expect(en.home.hero.ctaDemo).toBe("Book a Demo");
    expect(en.home.finalCta.cta).toBe("Start free");
    expect(en.home.finalCta.ctaDemo).toBe("Book a Demo");
    expect(en.features.hero.ctaTrial).toBe("Start free");
    expect(en.features.hero.ctaDemo).toBe("Book a Demo");
    expect(en.pricing.cta.buttonTrial).toBe("Start free");
    expect(en.pricing.cta.buttonDemo).toBe("Book a Demo");
    expect(en.pricing.cta.buttonSales).toBe("Contact Sales");

    expect(fr.home.hero.ctaPrimary).toBe("Commencez gratuitement");
    expect(fr.home.hero.ctaDemo).toBe("Réserver une démo");
    expect(fr.home.finalCta.cta).toBe("Commencez gratuitement");
    expect(fr.home.finalCta.ctaDemo).toBe("Réserver une démo");
    expect(fr.features.hero.ctaTrial).toBe("Commencez gratuitement");
    expect(fr.features.hero.ctaDemo).toBe("Réserver une démo");
    expect(fr.pricing.cta.buttonTrial).toBe("Commencez gratuitement");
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

  it("closes the demo modal when the route changes (back/forward / Link)", async () => {
    navigationMocks.pathname = "/features";
    const user = userEvent.setup();
    const view = renderWithIntl(
      <>
        <Hero />
        <DemoRequestModal />
      </>
    );

    await user.click(
      screen.getByRole("button", { name: en.home.hero.ctaDemo })
    );
    expect(
      screen.getByRole("dialog", { name: en.demoForm.heading })
    ).toBeInTheDocument();

    // Simulate App Router navigation (browser Back lands on Home).
    navigationMocks.pathname = "/";
    view.rerender(
      <>
        <Hero />
        <DemoRequestModal />
      </>
    );

    expect(
      screen.queryByRole("dialog", { name: en.demoForm.heading })
    ).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe("");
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

  it("keeps Tab inside the dialog while the submit button is disabled", async () => {
    let resolveFetch!: (value: {
      ok: boolean;
      json: () => Promise<{ success: boolean; acknowledged: boolean }>;
    }) => void;
    vi.stubGlobal(
      "fetch",
      vi.fn(
        () =>
          new Promise((resolve) => {
            resolveFetch = resolve;
          })
      )
    );

    const user = userEvent.setup();
    renderWithIntl(
      <>
        <Hero />
        <DemoRequestModal />
      </>
    );

    await user.click(
      screen.getByRole("button", { name: en.home.hero.ctaDemo })
    );
    const dialog = screen.getByRole("dialog", { name: en.demoForm.heading });

    await user.type(
      screen.getByLabelText(new RegExp(en.demoForm.nameLabel)),
      "Ada Broker"
    );
    await user.type(
      screen.getByLabelText(new RegExp(en.demoForm.emailLabel)),
      "ada@cabinet.fr"
    );
    await user.type(
      screen.getByLabelText(new RegExp(en.demoForm.companyLabel)),
      "Cabinet Ada"
    );
    await user.selectOptions(
      screen.getByLabelText(new RegExp(en.demoForm.roleLabel)),
      "other"
    );
    await user.click(screen.getByRole("button", { name: en.demoForm.submit }));

    expect(
      await screen.findByRole("button", { name: en.demoForm.submitting })
    ).toBeDisabled();

    // Disabled submit drops out of the tab order; simulate focus leaving.
    (document.activeElement as HTMLElement | null)?.blur();
    expect(dialog.contains(document.activeElement)).toBe(false);

    await user.tab();
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(
      screen.getByRole("link", { name: en.home.hero.ctaPrimary })
    ).not.toHaveFocus();

    resolveFetch({
      ok: true,
      json: async () => ({ success: true, acknowledged: true }),
    });
  });

  it("moves focus to Close on success and keeps Tab inside the dialog", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ success: true, acknowledged: true }),
      })
    );

    const user = userEvent.setup();
    renderWithIntl(
      <>
        <Hero />
        <DemoRequestModal />
      </>
    );

    await user.click(
      screen.getByRole("button", { name: en.home.hero.ctaDemo })
    );

    await user.type(
      screen.getByLabelText(new RegExp(en.demoForm.nameLabel)),
      "Ada Broker"
    );
    await user.type(
      screen.getByLabelText(new RegExp(en.demoForm.emailLabel)),
      "ada@cabinet.fr"
    );
    await user.type(
      screen.getByLabelText(new RegExp(en.demoForm.companyLabel)),
      "Cabinet Ada"
    );
    await user.selectOptions(
      screen.getByLabelText(new RegExp(en.demoForm.roleLabel)),
      "other"
    );
    await user.click(screen.getByRole("button", { name: en.demoForm.submit }));

    const dialog = await screen.findByRole("dialog", {
      name: en.demoForm.heading,
    });

    await waitFor(() => {
      expect(document.querySelector("[data-demo-success-close]")).toHaveFocus();
    });

    await user.tab();
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(
      screen.getByRole("link", { name: en.home.hero.ctaPrimary })
    ).not.toHaveFocus();

    // Shift+Tab reclaim when focus has left the dialog.
    (document.activeElement as HTMLElement | null)?.blur();
    await user.tab({ shift: true });
    expect(dialog.contains(document.activeElement)).toBe(true);
  });
});
