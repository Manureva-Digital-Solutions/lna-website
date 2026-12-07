"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

const CONSENT_KEY = "lna-cookie-consent";
/** CNIL / Gilbert (LNAW-12): store choice for 6 months, then ask again. */
const CONSENT_TTL_MS = 182 * 24 * 60 * 60 * 1000;

/** Dispatched when the user asks to reopen cookie preferences (footer link). */
export const COOKIE_CONSENT_OPEN_EVENT = "cookie-consent-open";

export type ConsentValue = "all" | "essential" | null;

type StoredConsent = {
  value: "all" | "essential";
  at: number;
};

/** Persist migrated/new consent. */
function writeStored(
  value: "all" | "essential",
  at = Date.now()
): StoredConsent {
  const payload: StoredConsent = { value, at };
  localStorage.setItem(CONSENT_KEY, JSON.stringify(payload));
  return payload;
}

/**
 * Legacy plain `"all"` / `"essential"` (pre–LNAW-12): intentional behaviour —
 * treat as full/essential consent, migrate to JSON with a **fresh** 182-day TTL
 * starting now, and **do not** re-prompt. Confirmed for Gilbert on #65 follow-up.
 */
function migrateLegacyConsent(value: "all" | "essential"): StoredConsent {
  return writeStored(value, Date.now());
}

function readStored(): StoredConsent | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(CONSENT_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as StoredConsent | string;
    // Legacy JSON-parsed string edge case (quoted) or plain handled in catch.
    if (parsed === "all" || parsed === "essential") {
      return migrateLegacyConsent(parsed);
    }
    if (
      parsed &&
      typeof parsed === "object" &&
      (parsed.value === "all" || parsed.value === "essential") &&
      typeof parsed.at === "number"
    ) {
      if (Date.now() - parsed.at > CONSENT_TTL_MS) {
        localStorage.removeItem(CONSENT_KEY);
        return null;
      }
      return parsed;
    }
  } catch {
    /* legacy non-JSON: localStorage value is exactly "all" | "essential" */
    if (raw === "all" || raw === "essential") {
      return migrateLegacyConsent(raw);
    }
  }
  localStorage.removeItem(CONSENT_KEY);
  return null;
}

export function getConsent(): ConsentValue {
  return readStored()?.value ?? null;
}

export function hasFullConsent(): boolean {
  return getConsent() === "all";
}

/**
 * Clears stored consent and opens the cookie banner again.
 * Wired from the footer "Cookie settings" / "Gérer les cookies" link (LNAW-94).
 */
export function openCookiePreferences() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(CONSENT_KEY);
  window.dispatchEvent(new CustomEvent(COOKIE_CONSENT_OPEN_EVENT));
  window.dispatchEvent(
    new CustomEvent("cookie-consent-change", { detail: null })
  );
}

function subscribeConsent(cb: () => void) {
  const onChange = () => cb();
  window.addEventListener(COOKIE_CONSENT_OPEN_EVENT, onChange);
  window.addEventListener("cookie-consent-change", onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(COOKIE_CONSENT_OPEN_EVENT, onChange);
    window.removeEventListener("cookie-consent-change", onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Client snapshot: consent value or "" when unset. */
function getConsentSnapshot(): string {
  return getConsent() ?? "";
}

/** SSR: unknown so the banner does not flash before hydration. */
function getServerSnapshot(): string {
  return "unknown";
}

/**
 * LNAW-12 — CNIL bar: compact full-width strip (56–64 px), never a floating
 * card over hero/CTAs. Text actions only; refuse (Essentiels) as easy as accept.
 */
export function CookieConsent() {
  const t = useTranslations("common");
  const consent = useSyncExternalStore(
    subscribeConsent,
    getConsentSnapshot,
    getServerSnapshot
  );
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    function onOpen() {
      setDismissed(false);
    }
    window.addEventListener(COOKIE_CONSENT_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(COOKIE_CONSENT_OPEN_EVENT, onOpen);
  }, []);

  // Show only when hydrated and no valid consent (empty string).
  const visible = !dismissed && consent === "";

  function accept(value: "all" | "essential") {
    writeStored(value);
    setDismissed(true);
    window.dispatchEvent(
      new CustomEvent("cookie-consent-change", { detail: value })
    );
  }

  if (!visible) return null;

  return (
    <div
      id="cookie-consent-banner"
      data-cookie-consent
      role="region"
      aria-label={t("cookieConsent.ariaLabel")}
      className="border-gray-20 text-foreground fixed inset-x-0 bottom-0 z-50 border-t bg-white"
    >
      <div className="mx-auto flex h-14 max-h-16 w-full items-center gap-3 px-4 sm:px-6">
        <p className="text-foreground min-w-0 flex-1 truncate text-sm leading-5">
          {t("cookieConsent.message")}
        </p>
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <Button
            type="button"
            variant="ghost"
            size="xs"
            data-cookie-consent-accept
            className="text-primary h-8 shrink-0 px-2 sm:px-3"
            onClick={() => accept("all")}
          >
            {t("cookieConsent.acceptAll")}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            data-cookie-consent-essential
            className="text-foreground h-8 shrink-0 px-2 sm:px-3"
            onClick={() => accept("essential")}
          >
            {t("cookieConsent.essentialOnly")}
          </Button>
        </div>
      </div>
    </div>
  );
}
