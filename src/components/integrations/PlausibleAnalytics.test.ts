import * as React from "react";
import { act, cleanup, render, waitFor } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { openCookiePreferences } from "@/components/integrations/CookieConsent";
import {
  PlausibleAnalytics,
  unloadPlausible,
} from "@/components/integrations/PlausibleAnalytics";

// PlausibleAnalytics resolves its domain at module load; set it before imports run.
const pageviews: Array<{ event: string; data?: { u?: string } }> = vi.hoisted(
  () => {
    process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN = "lnaflow.com";
    return [];
  }
);

const CONSENT_KEY = "lna-cookie-consent";
const UTM_KEY = "lna-utm";

const restoreStoredUtmSpy = vi.hoisted(() => vi.fn());
vi.mock("@/lib/analytics", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/analytics")>();
  return {
    ...actual,
    restoreStoredUtmToLocation: () => {
      restoreStoredUtmSpy();
      return actual.restoreStoredUtmToLocation();
    },
  };
});

/**
 * Emulate the Plausible tracker: it loads asynchronously after `afterInteractive`
 * and sends one pageview with the URL current at that moment.
 */
vi.mock("next/script", async () => {
  const ReactModule = await import("react");
  return {
    default: function MockScript(props: {
      src?: string;
      "data-domain"?: string;
    }) {
      ReactModule.useEffect(() => {
        const timer = setTimeout(() => {
          pageviews.push({
            event: "pageview",
            data: { u: window.location.href },
          });
        }, 0);
        return () => clearTimeout(timer);
      }, []);
      void props;
      return null;
    },
  };
});

function storeConsent(value: "all" | "essential") {
  localStorage.setItem(CONSENT_KEY, JSON.stringify({ value, at: Date.now() }));
}

function acceptAll() {
  storeConsent("all");
  window.dispatchEvent(
    new CustomEvent("cookie-consent-change", { detail: "all" })
  );
}

describe("PlausibleAnalytics consent-gated UTM handling", () => {
  afterEach(() => {
    cleanup();
    unloadPlausible();
    localStorage.clear();
    sessionStorage.clear();
    pageviews.length = 0;
    delete window.plausible;
    restoreStoredUtmSpy.mockClear();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("already-consented visitor: landing with UTMs then navigating does not rewrite the URL or attach stale UTMs", async () => {
    storeConsent("all");
    window.history.replaceState(null, "", "/en/pricing?utm_source=news");
    const first = render(React.createElement(PlausibleAnalytics));
    await waitFor(() => expect(pageviews).toHaveLength(1));
    expect(pageviews[0]?.event).toBe("pageview");
    expect(pageviews[0]?.data?.u).toContain("utm_source=news");
    // Live URL is authoritative while consented: nothing stored.
    expect(sessionStorage.getItem(UTM_KEY)).toBeNull();
    first.unmount();

    // A leftover stash (e.g. from an older build) must not leak onto the next page.
    sessionStorage.setItem(UTM_KEY, JSON.stringify({ utm_source: "news" }));
    window.history.replaceState(null, "", "/en/contact");
    pageviews.length = 0;

    const second = render(React.createElement(PlausibleAnalytics));
    await waitFor(() => expect(pageviews).toHaveLength(1));
    expect(window.location.pathname).toBe("/en/contact");
    expect(window.location.search).toBe("");
    expect(pageviews[0]?.data?.u).not.toContain("utm_");
    expect(sessionStorage.getItem(UTM_KEY)).toBeNull();
    second.unmount();
  });

  it("clears lna-utm after restore and on revoke", async () => {
    window.history.replaceState(null, "", "/en?utm_source=linkedin");

    const view = render(React.createElement(PlausibleAnalytics));
    expect(sessionStorage.getItem(UTM_KEY)).toBe(`{"utm_source":"linkedin"}`);

    // Client-side navigation drops the query, then the visitor accepts.
    window.history.replaceState(null, "", "/en/pricing");
    act(() => acceptAll());
    await waitFor(() =>
      expect(
        new URLSearchParams(window.location.search).get("utm_source")
      ).toBe("linkedin")
    );
    expect(sessionStorage.getItem(UTM_KEY)).toBeNull();

    // Revoke: stash any pending UTMs and reopen cookie settings.
    sessionStorage.setItem(UTM_KEY, JSON.stringify({ utm_source: "pending" }));
    act(() => openCookiePreferences());
    await waitFor(() => expect(sessionStorage.getItem(UTM_KEY)).toBeNull());
    expect(localStorage.getItem(CONSENT_KEY)).toBeNull();
    view.unmount();
  });

  it("late consent restores UTMs exactly once and sends one pageview", async () => {
    window.history.replaceState(
      null,
      "",
      "/en?utm_source=late&utm_campaign=r2"
    );
    const plausible = vi.fn();
    window.plausible = plausible;
    const replaceSpy = vi.spyOn(window.history, "replaceState");

    const view = render(React.createElement(PlausibleAnalytics));
    expect(JSON.parse(sessionStorage.getItem(UTM_KEY)!)).toEqual({
      utm_source: "late",
      utm_campaign: "r2",
    });

    // Next Link drops the query before consent is given.
    window.history.replaceState(null, "", "/en/pricing");
    replaceSpy.mockClear();
    act(() => acceptAll());

    await waitFor(() => {
      const params = new URLSearchParams(window.location.search);
      expect(params.get("utm_source")).toBe("late");
      expect(params.get("utm_campaign")).toBe("r2");
    });
    expect(window.location.pathname).toBe("/en/pricing");
    const rewrites = replaceSpy.mock.calls.filter(
      ([, , url]) => typeof url === "string" && url.includes("utm_")
    );
    expect(rewrites).toHaveLength(1);
    expect(sessionStorage.getItem(UTM_KEY)).toBeNull();

    await waitFor(() => expect(pageviews).toHaveLength(1));
    expect(pageviews[0]?.event).toBe("pageview");
    expect(pageviews[0]?.data?.u).toContain("utm_source=late");
    expect(pageviews[0]?.data?.u).toContain("utm_campaign=r2");

    // No double pageview.
    await new Promise((resolve) => setTimeout(resolve, 25));
    expect(pageviews).toHaveLength(1);

    // A subsequent navigation carries no stale UTMs.
    view.unmount();
    window.history.replaceState(null, "", "/en/contact");
    pageviews.length = 0;
    const next = render(React.createElement(PlausibleAnalytics));
    await waitFor(() => expect(pageviews).toHaveLength(1));
    expect(window.location.pathname).toBe("/en/contact");
    expect(window.location.search).toBe("");
    expect(pageviews[0]?.data?.u).not.toContain("utm_");
    next.unmount();
  });

  it("SSR hydration with existing full consent never restores stale lna-utm", async () => {
    storeConsent("all");
    sessionStorage.setItem(UTM_KEY, JSON.stringify({ utm_source: "legacy" }));
    window.history.replaceState(null, "", "/en/contact");
    const replaceSpy = vi.spyOn(window.history, "replaceState");

    // Server render: useSyncExternalStore returns the server snapshot (null),
    // so markup is empty. The client then hydrates with consent already "all".
    const html = renderToString(React.createElement(PlausibleAnalytics));
    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.appendChild(container);

    const root = hydrateRoot(
      container,
      React.createElement(PlausibleAnalytics)
    );

    await waitFor(() => expect(sessionStorage.getItem(UTM_KEY)).toBeNull());
    await waitFor(() => expect(pageviews).toHaveLength(1));

    expect(window.location.pathname).toBe("/en/contact");
    expect(window.location.search).toBe("");
    expect(pageviews[0]?.data?.u).not.toContain("utm_");
    expect(restoreStoredUtmSpy).not.toHaveBeenCalled();
    const rewrites = replaceSpy.mock.calls.filter(
      ([, , url]) => typeof url === "string" && url.includes("utm_")
    );
    expect(rewrites).toHaveLength(0);

    await act(async () => root.unmount());
    container.remove();
  });
});

describe("unloadPlausible", () => {
  afterEach(() => {
    document
      .querySelectorAll('script[data-domain], script[src*="plausible"]')
      .forEach((node) => node.remove());
    delete window.plausible;
    vi.restoreAllMocks();
  });

  it("removes injected tracker tags and the global", () => {
    const tracker = document.createElement("script");
    tracker.src = "https://plausible.io/js/script.js";
    tracker.setAttribute("data-domain", "lnaflow.com");
    document.head.appendChild(tracker);
    const unrelated = document.createElement("script");
    unrelated.src = "/_next/static/chunk.js";
    document.head.appendChild(unrelated);
    window.plausible = vi.fn();

    unloadPlausible();

    expect(
      document.querySelectorAll('script[data-domain], script[src*="plausible"]')
        .length
    ).toBe(0);
    expect(
      document.querySelector('script[src="/_next/static/chunk.js"]')
    ).not.toBeNull();
    expect(window.plausible).toBeUndefined();
  });
});
