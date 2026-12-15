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

/** Persist first-touch UTMs from the landing URL (Plausible also reads them live). */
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
  if (Object.keys(next).length === 0) return getStoredUtm();
  try {
    sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* private mode */
  }
  return next;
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
