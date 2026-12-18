import { describe, expect, it } from "vitest";
import en from "../../messages/en.json";
import fr from "../../messages/fr.json";

function keyPaths(value: unknown, prefix = ""): string[] {
  if (value === null || typeof value !== "object") {
    return [prefix];
  }
  return Object.entries(value as Record<string, unknown>).flatMap(([k, v]) =>
    keyPaths(v, prefix ? `${prefix}.${k}` : k)
  );
}

describe("EN/FR catalog parity for pricing", () => {
  it("keeps the whole EN and FR catalogs on the same key paths", () => {
    const enKeys = keyPaths(en).sort();
    const frKeys = keyPaths(fr).sort();
    expect(frKeys).toEqual(enKeys);
  });

  it("uses the same tier keys and brand names in both locales", () => {
    for (const locale of [en, fr]) {
      expect(Object.keys(locale.pricing.tiers)).toEqual([
        "starter",
        "professional",
        "high",
        "enterprise",
      ]);
      expect(locale.pricing.tiers.starter.name).toBe("Basic");
      expect(locale.pricing.tiers.professional.name).toBe("Professional");
      expect(locale.pricing.tiers.high.name).toBe("High");
      expect(locale.pricing.tiers.enterprise.name).toBe("Enterprise");
      expect(locale.pricing.comparison.headerStarter).toBe("Basic");
      expect(locale.pricing.comparison.headerProfessional).toBe("Professional");
      expect(locale.pricing.comparison.headerHigh).toBe("High");
      expect(locale.pricing.comparison.headerEnterprise).toBe("Enterprise");
    }
  });

  it("gives Basic, Professional and High the same self-serve structure", () => {
    for (const locale of [en, fr]) {
      for (const key of ["starter", "professional", "high"] as const) {
        const tier = locale.pricing.tiers[key] as Record<string, unknown>;
        expect(typeof tier.priceMonthly).toBe("string");
        expect(typeof tier.priceAnnual).toBe("string");
        expect(typeof tier.savings).toBe("string");
        expect(tier).not.toHaveProperty("price");
        expect(tier).not.toHaveProperty("priceDescription");
        expect(tier.cta).toBe(locale.pricing.tiers.starter.cta);
      }
      // Enterprise is the only contact-us tier.
      expect(locale.pricing.tiers.enterprise).toHaveProperty("price");
      expect(locale.pricing.tiers.enterprise.cta).not.toBe(
        locale.pricing.tiers.starter.cta
      );
    }
  });

  it("strips pre-VAT wording and outdated tier names from pricing copy", () => {
    for (const locale of [en, fr]) {
      const pricing = JSON.stringify(locale.pricing);
      const teaser = JSON.stringify(locale.home.pricingTeaser);
      const seo = JSON.stringify(locale.seo.pricing);
      const combined = `${pricing} ${teaser} ${seo}`;
      expect(combined).not.toMatch(/excl\. VAT|hors taxe|\bHT\b/i);
      expect(combined).not.toMatch(/€249|249 €|€207\.50|207,50 €|€498|498 €/);
      expect(combined).not.toMatch(/\b(Medium|Starter|Small)\b/);
    }
    expect(en.pricing.perMonth).toBe("/month incl. VAT");
    expect(fr.pricing.perMonth).toBe("/mois TTC");
    expect(en.pricing.billing.taxNote).toMatch(/include VAT/i);
    expect(fr.pricing.billing.taxNote).toMatch(/TTC/);
  });

  it("shows TTC annual totals and savings on each paid tier", () => {
    expect(en.pricing.tiers.starter.savings).toMatch(/€290\/year/);
    expect(en.pricing.tiers.professional.savings).toMatch(/€990\/year/);
    expect(en.pricing.tiers.high.savings).toMatch(/€2,290\/year/);
    expect(fr.pricing.tiers.starter.savings).toMatch(/290 €\/an/);
    expect(fr.pricing.tiers.professional.savings).toMatch(/990 €\/an/);
    expect(fr.pricing.tiers.high.savings).toMatch(/2 290 €\/an/);
  });
});
