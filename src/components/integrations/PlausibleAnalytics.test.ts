import { afterEach, describe, expect, it, vi } from "vitest";
import { unloadPlausible } from "@/components/integrations/PlausibleAnalytics";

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
