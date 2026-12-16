import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { act } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import en from "../../../messages/en.json";

// Override src/test/setup.tsx stub — this file tests the real AnimateIn.
vi.mock("@/components/ui/animate-in", async (importOriginal) =>
  importOriginal<typeof import("@/components/ui/animate-in")>()
);

vi.mock("framer-motion", async () => {
  const actual =
    await vi.importActual<typeof import("framer-motion")>("framer-motion");
  return {
    ...actual,
    // SSR-like: unknown until client; must not change first paint vs server.
    useReducedMotion: () => null,
  };
});

const { AnimateIn } = await import("@/components/ui/animate-in");

function wrap(ui: React.ReactNode) {
  return (
    <NextIntlClientProvider locale="en" messages={en}>
      {ui}
    </NextIntlClientProvider>
  );
}

function stubIntersectionObserver() {
  class MockIntersectionObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords(): IntersectionObserverEntry[] {
      return [];
    }
    root = null;
    rootMargin = "";
    thresholds = [0];
  }
  vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
}

describe("AnimateIn hydration", () => {
  let root: Root | null = null;
  let container: HTMLDivElement | null = null;

  beforeEach(() => {
    stubIntersectionObserver();
  });

  afterEach(() => {
    act(() => {
      root?.unmount();
    });
    root = null;
    container?.remove();
    container = null;
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("SSR HTML has no opacity/transform inline styles", () => {
    const html = renderToString(
      wrap(
        <AnimateIn className="hero-block">
          <h1>Hello</h1>
        </AnimateIn>
      )
    );
    expect(html).toMatch(/hero-block/);
    expect(html).not.toMatch(/opacity\s*:/);
    expect(html).not.toMatch(/transform\s*:/);
    expect(html).toContain("Hello");
  });

  it("hydrates without React #418 (server HTML matches first client paint)", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const html = renderToString(
      wrap(
        <AnimateIn>
          <p>Hydrate me</p>
        </AnimateIn>
      )
    );

    container = document.createElement("div");
    document.body.appendChild(container);
    container.innerHTML = html;

    // Do not flush effects here — first paint must match SSR (no
    // opacity/transform). Motion reveal enables only after rAF (LNAW-119).
    act(() => {
      root = hydrateRoot(
        container!,
        wrap(
          <AnimateIn>
            <p>Hydrate me</p>
          </AnimateIn>
        )
      );
    });

    expect(container.querySelector("[style*='opacity']")).toBeNull();
    expect(container.querySelector("[style*='transform']")).toBeNull();

    const hydrationNoise = errorSpy.mock.calls.filter((args) =>
      args.some(
        (a) =>
          typeof a === "string" &&
          (/hydration/i.test(a) ||
            /Minified React error #418/.test(a) ||
            /did not match/.test(a))
      )
    );
    expect(hydrationNoise).toEqual([]);
    expect(container.textContent).toContain("Hydrate me");
  });

  it("keeps first paint clean even when reduced-motion would allow animation", () => {
    const html = renderToString(
      wrap(
        <AnimateIn>
          <span>Keep visible</span>
        </AnimateIn>
      )
    );
    container = document.createElement("div");
    document.body.appendChild(container);
    container.innerHTML = html;

    act(() => {
      root = hydrateRoot(
        container!,
        wrap(
          <AnimateIn>
            <span>Keep visible</span>
          </AnimateIn>
        )
      );
    });

    expect(container.innerHTML).not.toMatch(/opacity/);
    expect(container.innerHTML).not.toMatch(/translate/i);
  });
});
