/**
 * Public prices for the marketing site, in EUR, VAT included (TTC).
 *
 * The pricing cards (via the locale catalogs) and the SoftwareApplication
 * JSON-LD both follow these figures. Live Stripe prices are VAT-inclusive,
 * so the site figures must stay TTC — never add a separate VAT on top.
 *
 * Every paid tier gets two months free on annual billing: annualPerYear is
 * 10 × monthly, and annualSavings is 2 × monthly. The displayed monthly
 * equivalent is annualPerYear / 12 rounded to the cent (29 × 10 = 290 →
 * €24.17/month; 99 × 10 = 990 → €82.50/month; 229 × 10 = 2,290 →
 * €190.83/month). Do not recompute it as equivalent × 12: 24.17 × 12 =
 * 290.04 and 190.83 × 12 = 2,289.96, not the billed annual total.
 *
 * Enterprise is the only contact-us tier; it has no numeric price here.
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
    annualPerYear: 990,
    annualSavings: 198,
  },
  high: {
    monthly: 229,
    annualPerMonth: 190.83,
    annualPerYear: 2290,
    annualSavings: 458,
  },
} as const;

/** Schema.org / Google price literal, e.g. "29.00". */
export function eurAmount(amount: number): string {
  return amount.toFixed(2);
}
