import { describe, expect, it } from "vitest";
import { pricingGraph } from "@/lib/structured-data";

const FAQS = [{ question: "Q?", answer: "A." }];

type OfferShape = {
  name: string;
  price: string;
  priceCurrency: string;
  priceSpecification: {
    price: string;
    priceCurrency: string;
    billingDuration: string;
    valueAddedTaxIncluded: boolean;
  };
};

function pricingApp(locale: string) {
  const graph = pricingGraph(
    locale,
    "description",
    { basic: "Basic", professional: "Professional", high: "High" },
    FAQS
  );
  return graph["@graph"][0] as { offers: OfferShape[] };
}

describe("pricingGraph structured data", () => {
  it("publishes monthly and annual TTC offers for all three paid tiers", () => {
    const offers = pricingApp("en").offers;
    expect(offers).toHaveLength(6);

    const summary = offers.map((o) => ({
      name: o.name,
      price: o.price,
      duration: o.priceSpecification.billingDuration,
    }));
    expect(summary).toEqual([
      { name: "Basic", price: "29.00", duration: "P1M" },
      { name: "Basic (billed annually)", price: "290.00", duration: "P1Y" },
      { name: "Professional", price: "99.00", duration: "P1M" },
      {
        name: "Professional (billed annually)",
        price: "990.00",
        duration: "P1Y",
      },
      { name: "High", price: "229.00", duration: "P1M" },
      { name: "High (billed annually)", price: "2290.00", duration: "P1Y" },
    ]);
  });

  it("marks every offer as EUR with VAT included", () => {
    for (const offer of pricingApp("en").offers) {
      expect(offer.priceCurrency).toBe("EUR");
      expect(offer.priceSpecification.priceCurrency).toBe("EUR");
      expect(offer.priceSpecification.valueAddedTaxIncluded).toBe(true);
      expect(offer.priceSpecification.price).toBe(offer.price);
    }
  });

  it("localises annual offer names in French", () => {
    const names = pricingApp("fr").offers.map((o) => o.name);
    expect(names).toEqual([
      "Basic",
      "Basic (facturation annuelle)",
      "Professional",
      "Professional (facturation annuelle)",
      "High",
      "High (facturation annuelle)",
    ]);
  });

  it("omits Enterprise (contact-us tier, no numeric price)", () => {
    const json = JSON.stringify(
      pricingGraph(
        "en",
        "description",
        { basic: "Basic", professional: "Professional", high: "High" },
        FAQS
      )
    );
    expect(json).not.toMatch(/Enterprise/);
    expect(json).not.toMatch(/249|207\.5|498/);
  });

  it("keeps the FAQPage graph alongside the SoftwareApplication", () => {
    const graph = pricingGraph(
      "en",
      "description",
      { basic: "Basic", professional: "Professional", high: "High" },
      FAQS
    )["@graph"];
    expect(graph).toHaveLength(2);
    expect(graph[1]["@type"]).toBe("FAQPage");
  });
});
