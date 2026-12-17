/**
 * Privacy-first analytics helpers (Plausible Cloud).
 * Events no-op until the Plausible script is loaded after full cookie consent.
 */

import { hasFullConsent } from "@/components/integrations/CookieConsent";

export const ANALYTICS_EVENTS = {
  demoRequest: "Demo Request",
  newsletterSignup: "Newsletter Signup",
  pricingCta: "Pricing CTA",
  videoPlay: "Video Play",
  videoComplete: "Video Complete",
} as const;

export type AnalyticsEvent =
  (typeof ANALYTICS_EVENTS)[keyof typeof ANALYTICS_EVENTS];

const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
] as const;

const UTM_STORAGE_KEY = "lna-utm";

export type UtmParams = Partial<Record<(typeof UTM_KEYS)[number], string>>;

/**
 * Persist first-touch UTMs from the landing URL (Plausible also reads them
 * live). Once full consent is already stored the live URL is authoritative,
 * so never store UTMs in that case.
 */
export function captureUtmFromLocation(
  search = typeof window !== "undefined" ? window.location.search : ""
): UtmParams {
  if (typeof window === "undefined") return {};
  const params = new URLSearchParams(search);
  const next: UtmParams = {};
  for (const key of UTM_KEYS) {
    const value = params.get(key);
    if (value) next[key] = value;
  }
  if (hasFullConsent()) return next;
  if (Object.keys(next).length === 0) return getStoredUtm();
  try {
    sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* private mode */
  }
  return next;
}

export function clearStoredUtm(): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(UTM_STORAGE_KEY);
  } catch {
    /* private mode */
  }
}

export function getStoredUtm(): UtmParams {
  if (typeof window === "undefined") return {};
  try {
    const raw = sessionStorage.getItem(UTM_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as UtmParams;
  } catch {
    return {};
  }
}

/** True when the URL already carries at least one utm_* parameter. */
export function hasUtmParams(search: string): boolean {
  const params = new URLSearchParams(search);
  return UTM_KEYS.some((key) => params.has(key));
}

/**
 * Late-consent attribution. Plausible reads utm_* from the page URL when the
 * first pageview fires, i.e. only after consent — by then a visitor who landed
 * on a campaign URL and navigated client-side (Next Link drops the query) would
 * have lost the UTMs. Put the stored first-touch UTMs back on the current URL
 * before the script loads. Returns true when the URL was rewritten.
 */
export function restoreStoredUtmToLocation(): boolean {
  if (typeof window === "undefined") return false;
  const { pathname, search, hash } = window.location;
  if (hasUtmParams(search)) {
    // Live URL wins; the stash is no longer needed.
    clearStoredUtm();
    return false;
  }
  const stored = getStoredUtm();
  const keys = UTM_KEYS.filter((key) => stored[key]);
  if (keys.length === 0) return false;
  const params = new URLSearchParams(search);
  for (const key of keys) params.set(key, stored[key] as string);
  const next = `${pathname}?${params.toString()}${hash}`;
  try {
    window.history.replaceState(window.history.state, "", next);
    // One-shot restore: never re-apply these UTMs on a later navigation.
    clearStoredUtm();
    return true;
  } catch {
    return false;
  }
}

/** Fire a Plausible custom event only when full consent is still active. */
export function trackEvent(
  name: AnalyticsEvent | string,
  props?: Record<string, string | number | boolean | undefined>
) {
  if (typeof window === "undefined") return;
  // After "Cookie settings" revoke, the script may linger — never fire without consent.
  if (!hasFullConsent()) return;
  if (!props) {
    window.plausible?.(name);
    return;
  }
  const cleaned: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(props)) {
    if (value !== undefined) cleaned[key] = value;
  }
  if (Object.keys(cleaned).length === 0) {
    window.plausible?.(name);
    return;
  }
  window.plausible?.(name, { props: cleaned });
}
