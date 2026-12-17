import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  ANALYTICS_EVENTS,
  captureUtmFromLocation,
  getStoredUtm,
  hasUtmParams,
  restoreStoredUtmToLocation,
  trackEvent,
} from "@/lib/analytics";

const CONSENT_KEY = "lna-cookie-consent";

describe("analytics UTM attribution", () => {
  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
    window.history.replaceState(null, "", "/fr");
  });

  it("stores utm_* parameters from the landing URL", () => {
    const stored = captureUtmFromLocation(
      "?utm_source=linkedin&utm_medium=social&utm_campaign=launch"
    );
    expect(stored).toEqual({
      utm_source: "linkedin",
      utm_medium: "social",
      utm_campaign: "launch",
    });
    expect(getStoredUtm()).toEqual(stored);
  });

  it("restores first-touch UTMs when consent arrives after client-side navigation", () => {
    captureUtmFromLocation("?utm_source=linkedin&utm_campaign=launch");
    // Next.js Link navigation drops the query string.
    window.history.replaceState(null, "", "/fr/pricing");
    expect(hasUtmParams(window.location.search)).toBe(false);

    expect(restoreStoredUtmToLocation()).toBe(true);
    const params = new URLSearchParams(window.location.search);
    expect(params.get("utm_source")).toBe("linkedin");
    expect(params.get("utm_campaign")).toBe("launch");
  });

  it("leaves the URL alone when it already carries UTMs or nothing is stored", () => {
    window.history.replaceState(null, "", "/fr?utm_source=newsletter");
    captureUtmFromLocation("?utm_source=linkedin");
    window.history.replaceState(null, "", "/fr?utm_source=newsletter");
    expect(restoreStoredUtmToLocation()).toBe(false);

    sessionStorage.clear();
    window.history.replaceState(null, "", "/fr/pricing");
    expect(restoreStoredUtmToLocation()).toBe(false);
  });
});

describe("analytics custom events", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("forwards name and cleaned props once full consent is stored", () => {
    localStorage.setItem(
      CONSENT_KEY,
      JSON.stringify({ value: "all", at: Date.now() })
    );
    const plausible = vi.fn();
    window.plausible = plausible;

    trackEvent(ANALYTICS_EVENTS.pricingCta, {
      tier: "starter",
      href: "https://app.lnaflow.com/register",
      placement: undefined,
    });

    expect(plausible).toHaveBeenCalledWith("Pricing CTA", {
      props: { tier: "starter", href: "https://app.lnaflow.com/register" },
    });
  });

  it("stays silent when consent is missing or essential-only", () => {
    const plausible = vi.fn();
    window.plausible = plausible;

    trackEvent(ANALYTICS_EVENTS.demoRequest);
    localStorage.setItem(
      CONSENT_KEY,
      JSON.stringify({ value: "essential", at: Date.now() })
    );
    trackEvent(ANALYTICS_EVENTS.newsletterSignup, { method: "footer" });

    expect(plausible).not.toHaveBeenCalled();
  });
});
