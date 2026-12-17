/**
 * Public prices for the marketing site, in EUR, VAT included (TTC, LNA-539:
 * the price shown is the price paid).
 *
 * The pricing cards (via the locale catalogs) and the SoftwareApplication
 * JSON-LD both follow these figures.
 *
 * Basic annual billing is Gilbert's decision (14 Dec 2026): two months free.
 * 29 × 10 = 290 per year, shown as €24.17/month (290 / 12, rounded to the
 * cent). The yearly saving is 29 × 2 = 58. Do not recompute the displayed
 * monthly equivalent as 24.17 × 12 (that is 290.04). Professional annual
 * prices are unchanged. High and Enterprise are contact-us tiers (High is
 * billed at €229/month and €2,290/year, but no public figure is shown).
 */
export const PRICES_EUR = {
  basic: {
    monthly: 29,
    annualPerMonth: 24.17,
    annualPerYear: 290,
    annualSavings: 58,
  },
  professional: {
    monthly: 99,
    annualPerMonth: 82.5,
    annualSavings: 198,
  },
} as const;

/** Schema.org / Google price literal, e.g. "29.00". */
export function eurAmount(amount: number): string {
  return amount.toFixed(2);
}
