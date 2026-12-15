import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import en from "../../../messages/en.json";
import fr from "../../../messages/fr.json";

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

/**
 * Marketing-site cookie banner Done criteria (split from app RGPD work):
 * analytics off until consent; choice persisted; footer reopens the bar.
 */
describe("marketing cookie consent Done criteria", () => {
  it("keeps Plausible off the tree until consent is all", () => {
    const plausible = read(
      "src/components/integrations/PlausibleAnalytics.tsx"
    );
    expect(plausible).toMatch(/consent !== "all"/);
    expect(plausible).toMatch(/unloadPlausible/);
    expect(plausible).not.toMatch(/googletagmanager|GTM-|GA_MEASUREMENT/i);

    const analytics = read("src/lib/analytics.ts");
    expect(analytics).toMatch(/hasFullConsent/);
    expect(analytics).toMatch(/if \(!hasFullConsent\(\)\) return/);
  });

  it("persists consent in localStorage with a six-month TTL", () => {
    const consent = read("src/components/integrations/CookieConsent.tsx");
    expect(consent).toMatch(/lna-cookie-consent/);
    expect(consent).toMatch(/CONSENT_TTL_MS/);
    expect(consent).toMatch(/182\s*\*/);
    expect(consent).toMatch(/JSON\.stringify/);
  });

  it("wires footer Cookie settings to reopen the banner", () => {
    const footer = read("src/components/layout/footer.tsx");
    expect(footer).toMatch(/openCookiePreferences/);
    expect(footer).toMatch(/data-cookie-settings/);
    expect(en.footer.cookieSettings).toBe("Cookie settings");
    expect(fr.footer.cookieSettings).toBe("Gérer les cookies");

    const consent = read("src/components/integrations/CookieConsent.tsx");
    expect(consent).toMatch(/COOKIE_CONSENT_OPEN_EVENT/);
    expect(consent).toMatch(/localStorage\.removeItem/);
  });

  it("mounts CookieConsent + Plausible from the locale layout", () => {
    const layout = read("src/app/[locale]/layout.tsx");
    expect(layout).toMatch(/CookieConsent/);
    expect(layout).toMatch(/PlausibleAnalytics/);
  });
});
