import { readFileSync } from "node:fs";
import { join } from "node:path";
import { screen } from "@testing-library/react";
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
  it("keeps shared FR/EN labels in common.*", () => {
    expect(en.common.startTrial).toBe("Start Trial");
    expect(en.common.bookDemo).toBe("Book a Demo");
    expect(fr.common.startTrial).toBe("Démarrer l'essai");
    expect(fr.common.bookDemo).toBe("Réserver une démo");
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

    const trial = screen.getByRole("link", { name: en.common.startTrial });
    expect(trial).toHaveAttribute("href", appUrls.register);

    const demo = screen.getByRole("button", { name: en.common.bookDemo });
    await user.click(demo);
    expect(
      screen.getByRole("dialog", { name: en.demoForm.heading })
    ).toBeInTheDocument();
  });
});
