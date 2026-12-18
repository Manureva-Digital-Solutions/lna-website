import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { PricingContent } from "./pricing-content";
import { renderWithIntl } from "@/test/render";
import { registerUrl } from "@/lib/app-urls";
import en from "../../../../messages/en.json";
import fr from "../../../../messages/fr.json";

/** Plan cards include `plan=` on the register URL. The closing band does not. */
function planRegisterLinks(name: string) {
  return screen
    .getAllByRole("link", { name })
    .filter((link) => (link.getAttribute("href") ?? "").includes("plan="));
}

function closingRegisterLink(name: string) {
  const matches = screen
    .getAllByRole("link", { name })
    .filter((link) => !(link.getAttribute("href") ?? "").includes("plan="));
  expect(matches).toHaveLength(1);
  return matches[0];
}

describe("PricingContent CTAs", () => {
  it("uses Carbon tokens on the annual savings badge (LNAW-153)", () => {
    const { container } = renderWithIntl(<PricingContent />);
    const badge = container.querySelector("[data-billing-savings]");
    expect(badge).toBeTruthy();
    expect(badge?.className).toContain("bg-gray-10");
    expect(badge?.className).toContain("text-primary");
    expect(badge?.className).toContain("border-gray-20");
    expect(badge?.className).not.toContain("bg-primary/10");
  });

  it("keeps cards close to the comparison table (LNAW-153)", () => {
    const { container } = renderWithIntl(<PricingContent />);
    const tiers = container.querySelector("[data-pricing-tiers]");
    const comparison = container.querySelector("[data-pricing-comparison]");
    expect(tiers?.className).toMatch(/\bmd:py-8\b/);
    expect(tiers?.className).not.toMatch(/\bmd:py-24\b/);
    expect(comparison?.className).toMatch(/\bmd:py-8\b/);
    expect(comparison?.className).not.toMatch(/\bmd:py-24\b/);
  });

  it("defers 4-col tier grid past ~1040 so FR trial CTAs do not overflow", () => {
    const { container } = renderWithIntl(<PricingContent />);
    const grid = container.querySelector(
      "[data-pricing-tiers] .mx-auto.grid.max-w-7xl"
    );
    expect(grid?.className).toMatch(/min-\[1312px\]:grid-cols-4/);
    expect(grid?.className).not.toMatch(/\blg:grid-cols-4\b/);

    const trialCtas = planRegisterLinks(en.pricing.tiers.starter.cta);
    expect(trialCtas.length).toBeGreaterThan(0);
    for (const cta of trialCtas) {
      expect(cta).toHaveClass("whitespace-normal");
    }

    const card = container.querySelector(
      "[data-pricing-tiers] .bg-card.border-border"
    );
    expect(card?.className).toMatch(/min-\[1312px\]:p-8/);
    expect(card?.className).not.toMatch(/\blg:p-8\b/);
  });

  it("renders comparison category rows without unkeyed fragments", () => {
    const { container } = renderWithIntl(<PricingContent />);
    const categoryCells = container.querySelectorAll("tbody td[colspan='5']");
    expect(categoryCells.length).toBeGreaterThan(0);
    // Categories should be unique table section labels from the catalog.
    const labels = [...categoryCells].map((el) => el.textContent?.trim());
    expect(new Set(labels).size).toBe(labels.length);
  });

  it("routes self-serve tier trials to register with plan + annual billing by default", () => {
    renderWithIntl(<PricingContent />);

    const trialLinks = planRegisterLinks(en.pricing.tiers.starter.cta);
    // Basic, Professional and High are self-serve; Enterprise is sales-led.
    expect(trialLinks).toHaveLength(3);
    expect(trialLinks[0]).toHaveAttribute(
      "href",
      registerUrl({ plan: "starter", billing: "annual" })
    );
    expect(trialLinks[1]).toHaveAttribute(
      "href",
      registerUrl({ plan: "professional", billing: "annual" })
    );
    expect(trialLinks[2]).toHaveAttribute(
      "href",
      registerUrl({ plan: "high", billing: "annual" })
    );
  });

  it("keeps Contact Sales on /contact for the enterprise tier only", () => {
    renderWithIntl(<PricingContent />);

    const salesLinks = screen.getAllByRole("link", {
      name: en.pricing.tiers.enterprise.cta,
    });
    // Enterprise card only; High is self-serve again.
    expect(salesLinks).toHaveLength(1);
    for (const link of salesLinks) {
      expect(link).toHaveAttribute("href", "/contact");
    }
  });

  it("shows High as a self-serve tier with its TTC price", () => {
    const { container } = renderWithIntl(<PricingContent />);
    const tierHeadings = [
      ...container.querySelectorAll("[data-pricing-tiers] h3"),
    ];
    const highHeading = tierHeadings.find(
      (h) => h.textContent === en.pricing.tiers.high.name
    );
    const highCard = highHeading?.closest(".bg-card");
    expect(highCard).toBeTruthy();
    expect(highCard?.textContent).toContain(en.pricing.tiers.high.priceAnnual);
    expect(highCard?.textContent).toContain(en.pricing.perMonth);
    expect(highCard?.textContent).toContain(en.pricing.tiers.high.savings);
    expect(highCard?.textContent).not.toMatch(/On request|Contact Sales/i);
    expect(highCard?.querySelector('a[href*="plan=HIGH"]')).toBeTruthy();
    expect(container.textContent).not.toMatch(/€249|€207\.50|€498/);
  });

  it("keeps Contact Sales on /contact for enterprise tiers", () => {
    renderWithIntl(<PricingContent />);

    const salesLinks = screen.getAllByRole("link", {
      name: en.pricing.tiers.enterprise.cta,
    });
    // Card + comparison table (final band is Start Trial + Book a Demo — LNAW-164).
    expect(salesLinks.length).toBeGreaterThanOrEqual(1);
    for (const link of salesLinks) {
      expect(link).toHaveAttribute("href", "/contact");
    }
  });

  it("sends the final Start Trial CTA to register with the current billing period", () => {
    renderWithIntl(<PricingContent />);

    expect(closingRegisterLink(en.pricing.cta.buttonTrial)).toHaveAttribute(
      "href",
      registerUrl({ billing: "annual" })
    );
    expect(
      screen.getByRole("button", { name: en.pricing.cta.buttonDemo })
    ).toBeInTheDocument();
  });

  it("updates register hrefs when switching to monthly billing", async () => {
    const user = userEvent.setup();
    renderWithIntl(<PricingContent />);

    await user.click(
      screen.getByRole("button", { name: en.pricing.billing.monthly })
    );

    const trialLinks = planRegisterLinks(en.pricing.tiers.starter.cta);
    expect(trialLinks).toHaveLength(3);
    expect(trialLinks[0]).toHaveAttribute(
      "href",
      registerUrl({ plan: "starter", billing: "monthly" })
    );
    expect(trialLinks[1]).toHaveAttribute(
      "href",
      registerUrl({ plan: "professional", billing: "monthly" })
    );
    expect(trialLinks[2]).toHaveAttribute(
      "href",
      registerUrl({ plan: "high", billing: "monthly" })
    );
    expect(closingRegisterLink(en.pricing.cta.buttonTrial)).toHaveAttribute(
      "href",
      registerUrl({ billing: "monthly" })
    );

    // Contact Sales stays on the sales form (enterprise tier only).
    for (const link of screen.getAllByRole("link", {
      name: en.pricing.tiers.enterprise.cta,
    })) {
      expect(link).toHaveAttribute("href", "/contact");
    }
  });

  it("uses FR CTA labels and the same register destinations", () => {
    renderWithIntl(<PricingContent />, { locale: "fr" });

    const trialLinks = planRegisterLinks(fr.pricing.tiers.starter.cta);
    expect(trialLinks).toHaveLength(3);
    expect(trialLinks[0]).toHaveAttribute(
      "href",
      registerUrl({ plan: "starter", billing: "annual" })
    );
    expect(trialLinks[1]).toHaveAttribute(
      "href",
      registerUrl({ plan: "professional", billing: "annual" })
    );
    expect(trialLinks[2]).toHaveAttribute(
      "href",
      registerUrl({ plan: "high", billing: "annual" })
    );

    expect(closingRegisterLink(fr.pricing.cta.buttonTrial)).toHaveAttribute(
      "href",
      registerUrl({ billing: "annual" })
    );
    expect(
      screen.getByRole("button", { name: fr.pricing.cta.buttonDemo })
    ).toBeInTheDocument();

    for (const link of screen.getAllByRole("link", {
      name: fr.pricing.tiers.enterprise.cta,
    })) {
      expect(link).toHaveAttribute("href", "/contact");
    }
  });
});
