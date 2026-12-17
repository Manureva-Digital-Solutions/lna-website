import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  CookieConsent,
  getConsent,
  openCookiePreferences,
} from "@/components/integrations/CookieConsent";
import { trackEvent } from "@/lib/analytics";
import { renderWithIntl } from "@/test/render";
import en from "../../../messages/en.json";

const CONSENT_KEY = "lna-cookie-consent";

describe("marketing cookie consent banner", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("shows the banner when no choice is stored", () => {
    renderWithIntl(<CookieConsent />);
    expect(
      screen.getByRole("region", {
        name: en.common.cookieConsent.ariaLabel,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: en.common.cookieConsent.acceptAll })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: en.common.cookieConsent.essentialOnly,
      })
    ).toBeInTheDocument();
  });

  it("persists accept-all and hides the banner on later visits", async () => {
    const user = userEvent.setup();
    const { unmount } = renderWithIntl(<CookieConsent />);
    await user.click(
      screen.getByRole("button", { name: en.common.cookieConsent.acceptAll })
    );
    expect(getConsent()).toBe("all");
    const raw = localStorage.getItem(CONSENT_KEY);
    expect(raw).toBeTruthy();
    expect(JSON.parse(raw!).value).toBe("all");
    expect(screen.queryByRole("region")).not.toBeInTheDocument();

    unmount();
    renderWithIntl(<CookieConsent />);
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
  });

  it("persists essential-only without full analytics consent", async () => {
    const user = userEvent.setup();
    renderWithIntl(<CookieConsent />);
    await user.click(
      screen.getByRole("button", {
        name: en.common.cookieConsent.essentialOnly,
      })
    );
    expect(getConsent()).toBe("essential");
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
  });

  it("reopens the banner after Cookie settings clears the stored choice", async () => {
    const user = userEvent.setup();
    renderWithIntl(<CookieConsent />);
    await user.click(
      screen.getByRole("button", { name: en.common.cookieConsent.acceptAll })
    );
    expect(screen.queryByRole("region")).not.toBeInTheDocument();

    act(() => {
      openCookiePreferences();
    });
    expect(localStorage.getItem(CONSENT_KEY)).toBeNull();
    expect(getConsent()).toBeNull();
    expect(
      await screen.findByRole("region", {
        name: en.common.cookieConsent.ariaLabel,
      })
    ).toBeInTheDocument();
  });

  it("re-prompts once the six-month consent TTL has elapsed", () => {
    localStorage.setItem(
      CONSENT_KEY,
      JSON.stringify({
        value: "all",
        at: Date.now() - 183 * 24 * 60 * 60 * 1000,
      })
    );
    expect(getConsent()).toBeNull();
    renderWithIntl(<CookieConsent />);
    expect(
      screen.getByRole("region", {
        name: en.common.cookieConsent.ariaLabel,
      })
    ).toBeInTheDocument();
  });

  it("does not fire trackEvent without full consent", () => {
    const plausible = vi.fn();
    window.plausible = plausible;
    localStorage.removeItem(CONSENT_KEY);
    trackEvent("Demo Request");
    expect(plausible).not.toHaveBeenCalled();

    localStorage.setItem(
      CONSENT_KEY,
      JSON.stringify({ value: "essential", at: Date.now() })
    );
    trackEvent("Demo Request");
    expect(plausible).not.toHaveBeenCalled();

    localStorage.setItem(
      CONSENT_KEY,
      JSON.stringify({ value: "all", at: Date.now() })
    );
    trackEvent("Demo Request");
    expect(plausible).toHaveBeenCalledWith("Demo Request");
  });
});
