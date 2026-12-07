"use client";

import { useEffect, useSyncExternalStore } from "react";
import Script from "next/script";
import {
  getConsent,
  type ConsentValue,
} from "@/components/integrations/CookieConsent";
import { captureUtmFromLocation } from "@/lib/analytics";

/**
 * LNAW-12 — Plausible Cloud (EU). Script loads only after full cookie consent.
 * Domain confirmed by Gilbert (07-Dec): lnaflow.com.
 * Optional NEXT_PUBLIC_PLAUSIBLE_DOMAIN overrides the default; optional
 * NEXT_PUBLIC_PLAUSIBLE_SCRIPT_SRC overrides https://plausible.io/js/script.js.
 *
 * NEXT_PUBLIC_* is inlined at `next build` — changing env requires a rebuild.
 */
const PLAUSIBLE_DOMAIN =
  process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN?.trim() || "lnaflow.com";
const PLAUSIBLE_SCRIPT_SRC =
  process.env.NEXT_PUBLIC_PLAUSIBLE_SCRIPT_SRC?.trim() ||
  "https://plausible.io/js/script.js";

function subscribeConsent(cb: () => void) {
  const onChange = () => cb();
  window.addEventListener("cookie-consent-change", onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener("cookie-consent-change", onChange);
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

  if (consent !== "all") return null;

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
