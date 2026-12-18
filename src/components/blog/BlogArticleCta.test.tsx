import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { BlogArticleCta } from "@/components/blog/BlogArticleCta";
import { DemoRequestModal } from "@/components/forms/DemoRequestModal";
import { renderWithIntl } from "@/test/render";
import { appUrls } from "@/lib/app-urls";
import en from "../../../messages/en.json";
import fr from "../../../messages/fr.json";

describe("BlogArticleCta (LNAW-171)", () => {
  it("renders EN register + demo CTAs and opens the Book a Demo modal", async () => {
    const user = userEvent.setup();
    renderWithIntl(
      <>
        <BlogArticleCta />
        <DemoRequestModal />
      </>
    );

    expect(
      screen.getByRole("heading", { name: en.home.finalCta.heading })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: en.home.finalCta.cta })
    ).toHaveAttribute("href", appUrls.register);

    await user.click(
      screen.getByRole("button", { name: en.home.finalCta.ctaDemo })
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("renders FR CTA labels", () => {
    renderWithIntl(<BlogArticleCta />, { locale: "fr" });
    expect(
      screen.getByRole("link", { name: fr.home.finalCta.cta })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: fr.home.finalCta.ctaDemo })
    ).toBeInTheDocument();
  });
});
