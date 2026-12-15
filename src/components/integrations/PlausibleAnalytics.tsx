"use client";

import { useEffect, useSyncExternalStore } from "react";
import Script from "next/script";
import {
  COOKIE_CONSENT_OPEN_EVENT,
  getConsent,
  type ConsentValue,
} from "@/components/integrations/CookieConsent";
import { captureUtmFromLocation } from "@/lib/analytics";

/**
 * Plausible Cloud (EU). Script loads only after full cookie consent.
 *
 * Domain resolution:
 * 1. NEXT_PUBLIC_PLAUSIBLE_DOMAIN when set
 * 2. else hostname from NEXT_PUBLIC_SITE_URL, but only when it is lnaflow.com
 *    (www.lnaflow.com → lnaflow.com). Staging SITE_URL must not fall back to
 *    the production Plausible site.
 *
 * NEXT_PUBLIC_* is inlined at `next build` — changing env requires a rebuild.
 */
function resolvePlausibleDomain(): string | undefined {
  const explicit = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN?.trim();
  if (explicit) return explicit;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!siteUrl) return undefined;
  try {
    const host = new URL(siteUrl).hostname.replace(/^www\./, "");
    return host === "lnaflow.com" ? "lnaflow.com" : undefined;
  } catch {
    return undefined;
  }
}

const PLAUSIBLE_DOMAIN = resolvePlausibleDomain();
const PLAUSIBLE_SCRIPT_SRC =
  process.env.NEXT_PUBLIC_PLAUSIBLE_SCRIPT_SRC?.trim() ||
  "https://plausible.io/js/script.js";

/** Remove injected Plausible tags and the global when consent is revoked. */
export function unloadPlausible() {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  document
    .querySelectorAll('script[data-domain], script[src*="plausible"]')
    .forEach((node) => node.remove());
  try {
    delete window.plausible;
  } catch {
    window.plausible = undefined;
  }
}

function subscribeConsent(cb: () => void) {
  const onChange = () => cb();
  window.addEventListener("cookie-consent-change", onChange);
  window.addEventListener(COOKIE_CONSENT_OPEN_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener("cookie-consent-change", onChange);
    window.removeEventListener(COOKIE_CONSENT_OPEN_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function getConsentSnapshot(): ConsentValue {
  return getConsent();
}

function getServerSnapshot(): ConsentValue {
  return null;
}

export function PlausibleAnalytics() {
  const consent = useSyncExternalStore(
    subscribeConsent,
    getConsentSnapshot,
    getServerSnapshot
  );

  useEffect(() => {
    captureUtmFromLocation();
  }, []);

  useEffect(() => {
    if (consent !== "all") unloadPlausible();
  }, [consent]);

  if (consent !== "all" || !PLAUSIBLE_DOMAIN) return null;

  return (
    <Script
      defer
      data-domain={PLAUSIBLE_DOMAIN}
      data-plausible-status="loading"
      src={PLAUSIBLE_SCRIPT_SRC}
      strategy="afterInteractive"
    />
  );
}
