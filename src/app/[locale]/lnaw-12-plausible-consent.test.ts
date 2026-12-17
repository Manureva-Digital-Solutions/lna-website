import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import en from "../../../messages/en.json";
import fr from "../../../messages/fr.json";
import { ANALYTICS_EVENTS } from "@/lib/analytics";

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

describe("LNAW-12 Plausible + CNIL cookie consent", () => {
  it("ships Plausible loader gated on full consent; domain from env or lnaflow SITE_URL", () => {
    expect(
      existsSync(
        join(root, "src/components/integrations/PlausibleAnalytics.tsx")
      )
    ).toBe(true);
    const plausible = read(
      "src/components/integrations/PlausibleAnalytics.tsx"
    );
    expect(plausible).toMatch(/NEXT_PUBLIC_PLAUSIBLE_DOMAIN/);
    expect(plausible).toMatch(/NEXT_PUBLIC_SITE_URL/);
    expect(plausible).toMatch(/resolvePlausibleDomain/);
    expect(plausible).toMatch(/consent !== "all"/);
    expect(plausible).toMatch(/unloadPlausible/);
    expect(plausible).toMatch(/lnaflow\.com/);
    expect(plausible).toMatch(/plausible\.io\/js\/script\.js/);
    expect(plausible).not.toMatch(/googletagmanager|GTM-|GA_MEASUREMENT/i);

    const layout = read("src/app/[locale]/layout.tsx");
    expect(layout).toMatch(/PlausibleAnalytics/);
  });

  it("stores consent with 6-month TTL and equal accept/refuse actions", () => {
    const consent = read("src/components/integrations/CookieConsent.tsx");
    expect(consent).toMatch(/CONSENT_TTL_MS/);
    expect(consent).toMatch(/182\s*\*/);
    expect(consent).toMatch(/accept\("all"\)/);
    expect(consent).toMatch(/accept\("essential"\)/);
    expect(consent).toMatch(/JSON\.stringify/);
  });

  it("uses a compact full-width cookie bar (not a floating card)", () => {
    const consent = read("src/components/integrations/CookieConsent.tsx");
    expect(consent).toMatch(/data-cookie-consent/);
    expect(consent).toMatch(/id="cookie-consent-banner"/);
    expect(consent).toMatch(/border-gray-20/);
    expect(consent).toMatch(/min-h-14/);
    expect(consent).toMatch(/inset-x-0 bottom-0/);
    // 390px: message must wrap (no truncate) so the bar text is not cut off.
    expect(consent).not.toMatch(/\btruncate\b/);
    expect(consent).not.toMatch(/sm:max-w-sm/);
    expect(consent).not.toMatch(/sm:bottom-4/);
    expect(consent).not.toMatch(/sm:left-4/);

    // Gilbert #89: accept must read « Accepter », not « S’abonner ».
    expect(fr.common.cookieConsent.acceptAll).toBe("Accepter");
    expect(fr.common.cookieConsent.essentialOnly).toBe("Essentiels");
    expect(en.common.cookieConsent.acceptAll).toBe("Accept");
    expect(en.common.cookieConsent.essentialOnly).toBe("Essential");
    expect(fr.common.cookieConsent.message.length).toBeGreaterThan(10);
    expect(en.common.cookieConsent.message.length).toBeGreaterThan(10);
  });

  it("fires custom events for demo, newsletter, and pricing CTA via trackEvent", () => {
    expect(ANALYTICS_EVENTS.demoRequest).toBe("Demo Request");
    expect(ANALYTICS_EVENTS.newsletterSignup).toBe("Newsletter Signup");
    expect(ANALYTICS_EVENTS.pricingCta).toBe("Pricing CTA");

    const demo = read("src/components/forms/DemoRequestForm.tsx");
    expect(demo).toMatch(/ANALYTICS_EVENTS\.demoRequest/);
    expect(demo).not.toMatch(/window\.gtag/);

    const newsletter = read("src/components/layout/newsletter-form.tsx");
    expect(newsletter).toMatch(/ANALYTICS_EVENTS\.newsletterSignup/);
    expect(newsletter).not.toMatch(/window\.gtag/);

    const pricing = read("src/app/[locale]/pricing/pricing-content.tsx");
    expect(pricing).toMatch(/ANALYTICS_EVENTS\.pricingCta/);
  });

  it("unloads the tracker and reloads the tab when consent is revoked", () => {
    const plausible = read(
      "src/components/integrations/PlausibleAnalytics.tsx"
    );
    // Removing the <script> tag alone leaves the already-running tracker's
    // history listeners active; the revoke path must reload the tab.
    expect(plausible).toMatch(/restoreStoredUtmToLocation\(\)/);
    expect(plausible).toMatch(/script\[data-domain\]/);
    expect(plausible).toMatch(/window\.location\.reload\(\)/);
  });

  it("replaces GA env with Plausible in .env.example (domain commented out)", () => {
    const env = read(".env.example");
    expect(env).toMatch(/#\s*NEXT_PUBLIC_PLAUSIBLE_DOMAIN=/);
    expect(env).not.toMatch(/^NEXT_PUBLIC_PLAUSIBLE_DOMAIN=/m);
    expect(env).not.toMatch(/NEXT_PUBLIC_GA_MEASUREMENT_ID/);
  });
});
