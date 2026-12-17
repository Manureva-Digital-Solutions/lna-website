import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  ANALYTICS_EVENTS,
  captureUtmFromLocation,
  clearStoredUtm,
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

  it("clears stored UTMs after restore so later navigations are clean", () => {
    captureUtmFromLocation("?utm_source=linkedin&utm_campaign=launch");
    window.history.replaceState(null, "", "/fr/pricing");
    expect(restoreStoredUtmToLocation()).toBe(true);
    expect(sessionStorage.getItem("lna-utm")).toBeNull();
    expect(getStoredUtm()).toEqual({});

    window.history.replaceState(null, "", "/fr/contact");
    expect(restoreStoredUtmToLocation()).toBe(false);
    expect(window.location.search).toBe("");
  });

  it("does not store UTMs when full consent is already granted", () => {
    localStorage.setItem(
      CONSENT_KEY,
      JSON.stringify({ value: "all", at: Date.now() })
    );
    window.history.replaceState(null, "", "/fr?utm_source=news");
    expect(captureUtmFromLocation("?utm_source=news")).toEqual({
      utm_source: "news",
    });
    expect(sessionStorage.getItem("lna-utm")).toBeNull();

    clearStoredUtm();
    expect(sessionStorage.getItem("lna-utm")).toBeNull();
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
