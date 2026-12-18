import { readFileSync } from "node:fs";
import { join } from "node:path";
import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PricingTeaser } from "@/components/landing/PricingTeaser";
import { renderWithIntl } from "@/test/render";
import en from "../../../messages/en.json";
import fr from "../../../messages/fr.json";

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

/** Matches a positive “card required” claim, not “no/sans/aucune … required”. */
const EN_CARD_REQUIRED = /(?<![Nn]o )[Cc]redit card required/;
const FR_CARD_REQUIRED =
  /(?<![Ss]ans )(?<![Aa]ucune )[Cc]arte bancaire requise/;

describe("LNAW-165 homepage pricing teaser", () => {
  it("wires PricingTeaser on the homepage before FinalCta", () => {
    const page = read("src/app/[locale]/page.tsx");
    expect(page).toMatch(/PricingTeaser/);
    expect(page.indexOf("PricingTeaser")).toBeLessThan(
      page.indexOf("FinalCta")
    );
  });

  it("shows EN teaser copy and links to /pricing on a primary band", () => {
    const { container } = renderWithIntl(<PricingTeaser />);
    const band = container.querySelector("[data-pricing-teaser]");
    expect(band).not.toBeNull();
    expect(band).toHaveClass("bg-primary");
    expect(screen.getByText(en.home.pricingTeaser.line)).toBeInTheDocument();
    expect(en.home.pricingTeaser.line).toMatch(/€24\.17\/month/i);
    expect(en.home.pricingTeaser.line).toMatch(/incl\. VAT/i);
    expect(en.home.pricingTeaser.line).toMatch(/billed annually/i);
    expect(en.home.pricingTeaser.line).toMatch(/25 documents/i);
    expect(en.home.pricingTeaser.line).toMatch(/no credit card required/i);
    expect(en.home.pricingTeaser.line).not.toMatch(/14-day/i);
    expect(en.home.pricingTeaser.line).not.toMatch(EN_CARD_REQUIRED);
    const link = screen.getByRole("link", { name: en.home.pricingTeaser.cta });
    expect(link).toHaveAttribute("href", "/pricing");
    expect(link).toHaveAttribute("data-slot", "button");
  });

  it("shows FR teaser copy without requiring a card", () => {
    renderWithIntl(<PricingTeaser />, { locale: "fr" });
    expect(screen.getByText(fr.home.pricingTeaser.line)).toBeInTheDocument();
    expect(fr.home.pricingTeaser.line).toMatch(/24[,.]17\s*€\/mois/i);
    expect(fr.home.pricingTeaser.line).toMatch(/TTC/);
    expect(fr.home.pricingTeaser.line).toMatch(/facturation annuelle/i);
    expect(fr.home.pricingTeaser.line).toMatch(/25 documents/i);
    expect(fr.home.pricingTeaser.line).toMatch(/sans carte bancaire/i);
    expect(fr.home.pricingTeaser.line).not.toMatch(/14 jours/i);
    expect(fr.home.pricingTeaser.line).not.toMatch(FR_CARD_REQUIRED);
    expect(
      screen.getByRole("link", { name: fr.home.pricingTeaser.cta })
    ).toHaveAttribute("href", "/pricing");
  });

  it("keeps /pricing copy free of credit-card-required claims", () => {
    expect(JSON.stringify(en.seo.pricing)).not.toMatch(EN_CARD_REQUIRED);
    expect(JSON.stringify(en.pricing)).not.toMatch(EN_CARD_REQUIRED);
    expect(JSON.stringify(en.home.pricingTeaser)).not.toMatch(EN_CARD_REQUIRED);
    expect(en.pricing.trust.t2).toMatch(/No credit card required/i);
    expect(en.pricing.faq.q1.answer).toMatch(/25 documents/i);
    expect(en.pricing.faq.q1.answer).toMatch(/no credit card is required/i);
    expect(en.pricing.faq.q1.answer).not.toMatch(/14-day/i);
    expect(fr.pricing.trust.t2).toMatch(/Sans carte bancaire/i);
    expect(fr.pricing.faq.q1.answer).toMatch(/25 documents/i);
    expect(JSON.stringify(fr.pricing)).not.toMatch(FR_CARD_REQUIRED);
    expect(JSON.stringify(fr.seo.pricing)).not.toMatch(FR_CARD_REQUIRED);
  });
});
