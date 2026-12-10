import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { FinalCta } from "@/components/landing/FinalCta";
import { DemoRequestModal } from "@/components/forms/DemoRequestModal";
import { renderWithIntl } from "@/test/render";
import { appUrls } from "@/lib/app-urls";
import en from "../../../messages/en.json";
import fr from "../../../messages/fr.json";

describe("FinalCta", () => {
  it("renders EN final-block copy and dual CTAs (trial + book demo)", async () => {
    const user = userEvent.setup();
    renderWithIntl(
      <>
        <FinalCta />
        <DemoRequestModal />
      </>
    );

    const copy = en.home.finalCta;
    expect(
      screen.getByRole("heading", { level: 2, name: copy.heading })
    ).toBeInTheDocument();
    expect(screen.getByText(copy.reassurance)).toBeInTheDocument();

    const band = document.querySelector("[data-final-cta]");
    expect(band).not.toBeNull();
    expect(band).toHaveClass("bg-background");

    const trial = screen.getByRole("link", { name: en.common.startTrial });
    expect(trial).toHaveAttribute("href", appUrls.register);
    expect(trial).not.toHaveAttribute("role", "button");
    expect(trial).toHaveAttribute("data-icon", "inline-end");
    expect(trial).toHaveClass("bg-primary");

    const demo = screen.getByRole("button", { name: en.common.bookDemo });
    expect(demo).toHaveAttribute("type", "button");
    await user.click(demo);
    expect(
      screen.getByRole("dialog", { name: en.demoForm.heading })
    ).toBeInTheDocument();
  });

  it("renders matching FR copy and dual CTAs", () => {
    renderWithIntl(<FinalCta />, { locale: "fr" });

    const copy = fr.home.finalCta;
    expect(
      screen.getByRole("heading", { level: 2, name: copy.heading })
    ).toBeInTheDocument();
    expect(screen.getByText(copy.reassurance)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: fr.common.startTrial })
    ).toHaveAttribute("href", appUrls.register);
    expect(
      screen.getByRole("button", { name: fr.common.bookDemo })
    ).toBeInTheDocument();
  });

  it("matches the hero primary CTA label and destination", () => {
    expect(en.home.finalCta.cta).toBe(en.common.startTrial);
    expect(fr.home.finalCta.cta).toBe(fr.common.startTrial);
    expect(en.home.hero.ctaPrimary).toBe(en.common.startTrial);
    expect(fr.home.hero.ctaPrimary).toBe(fr.common.startTrial);

    renderWithIntl(<FinalCta />);
    expect(
      screen.getByRole("link", { name: en.common.startTrial })
    ).toHaveAttribute("href", appUrls.register);
  });

  it("has no logos; exposes trial link and demo button", () => {
    renderWithIntl(<FinalCta />);

    const band = document.querySelector("[data-final-cta]") as HTMLElement;
    expect(within(band).getAllByRole("heading")).toHaveLength(1);
    expect(within(band).getAllByRole("link")).toHaveLength(1);
    expect(within(band).getAllByRole("button")).toHaveLength(1);
    expect(within(band).queryByRole("img")).toBeNull();
  });
});
