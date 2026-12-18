import { describe, expect, it } from "vitest";
import { PRICES_EUR, eurAmount } from "@/lib/pricing";

/**
 * Finalised public pricing (17 Dec 2026), VAT included (TTC):
 * Basic €29/€290, Professional €99/€990, High €229/€2,290.
 */
describe("PRICES_EUR", () => {
  it("publishes the finalised TTC monthly prices", () => {
    expect(PRICES_EUR.basic.monthly).toBe(29);
    expect(PRICES_EUR.professional.monthly).toBe(99);
    expect(PRICES_EUR.high.monthly).toBe(229);
  });

  it("gives two months free on every annual plan", () => {
    for (const tier of Object.values(PRICES_EUR)) {
      expect(tier.annualPerYear).toBe(tier.monthly * 10);
      expect(tier.annualSavings).toBe(tier.monthly * 2);
    }
    expect(PRICES_EUR.basic.annualPerYear).toBe(290);
    expect(PRICES_EUR.professional.annualPerYear).toBe(990);
    expect(PRICES_EUR.high.annualPerYear).toBe(2290);
  });

  it("derives the displayed monthly equivalent from the annual total", () => {
    for (const tier of Object.values(PRICES_EUR)) {
      const expected = Math.round((tier.annualPerYear / 12) * 100) / 100;
      expect(tier.annualPerMonth).toBe(expected);
    }
    expect(PRICES_EUR.basic.annualPerMonth).toBe(24.17);
    expect(PRICES_EUR.professional.annualPerMonth).toBe(82.5);
    expect(PRICES_EUR.high.annualPerMonth).toBe(190.83);
  });

  it("formats Schema.org price literals to two decimals", () => {
    expect(eurAmount(29)).toBe("29.00");
    expect(eurAmount(290)).toBe("290.00");
    expect(eurAmount(229)).toBe("229.00");
    expect(eurAmount(2290)).toBe("2290.00");
    expect(eurAmount(82.5)).toBe("82.50");
  });
});
