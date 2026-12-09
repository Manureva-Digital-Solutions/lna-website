import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import type { ReactElement } from "react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import {
  MixedBatchLoopVisual,
  YourTemplateLoopVisual,
  tileLoopSources,
} from "@/components/landing/visuals/TileLoopVisual";
import { renderWithIntl } from "@/test/render";
import en from "../../../../messages/en.json";
import fr from "../../../../messages/fr.json";
import { existsSync } from "node:fs";
import { join } from "node:path";

const reducedMotionState = { current: false as boolean | null };

vi.mock("framer-motion", async () => {
  const actual =
    await vi.importActual<typeof import("framer-motion")>("framer-motion");
  return {
    ...actual,
    useReducedMotion: () => reducedMotionState.current,
  };
});

function withIntl(ui: ReactElement, locale: "en" | "fr" = "en") {
  return (
    <NextIntlClientProvider
      locale={locale}
      messages={locale === "fr" ? fr : en}
    >
      {ui}
    </NextIntlClientProvider>
  );
}

function stubIntersectionObserver(intersecting = true) {
  class MockIntersectionObserver {
    callback: IntersectionObserverCallback;
    constructor(callback: IntersectionObserverCallback) {
      this.callback = callback;
    }
    observe(target: Element) {
      this.callback(
        [
          {
            isIntersecting: intersecting,
            target,
            intersectionRatio: intersecting ? 1 : 0,
          } as IntersectionObserverEntry,
        ],
        this as unknown as IntersectionObserver
      );
    }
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

describe("TileLoopVisual (LNAW-161)", () => {
  beforeEach(() => {
    reducedMotionState.current = false;
    stubIntersectionObserver(true);
    HTMLMediaElement.prototype.play = vi.fn(function play(
      this: HTMLMediaElement
    ) {
      this.dispatchEvent(new Event("play"));
      return Promise.resolve();
    });
    HTMLMediaElement.prototype.pause = vi.fn(function pause(
      this: HTMLMediaElement
    ) {
      this.dispatchEvent(new Event("pause"));
    });
    HTMLMediaElement.prototype.load = vi.fn();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("exposes FR/EN P3 and P4 media packs under /media/loops (no mobile cut)", () => {
    expect(tileLoopSources("mixed-batch", "fr")).toEqual({
      webmSrc: "/media/loops/lna-mixed-batch-fr.webm",
      mp4Src: "/media/loops/lna-mixed-batch-fr.mp4",
      posterSrc: "/media/loops/lna-mixed-batch-fr-poster.webp",
    });
    expect(tileLoopSources("your-template", "en")).toEqual({
      webmSrc: "/media/loops/lna-your-template-en.webm",
      mp4Src: "/media/loops/lna-your-template-en.mp4",
      posterSrc: "/media/loops/lna-your-template-en-poster.webp",
    });
    const root = process.cwd();
    for (const pack of ["mixed-batch", "your-template"] as const) {
      for (const lang of ["fr", "en"] as const) {
        for (const ext of ["webm", "mp4"] as const) {
          expect(
            existsSync(
              join(root, "public/media/loops", `lna-${pack}-${lang}.${ext}`)
            )
          ).toBe(true);
        }
        expect(
          existsSync(
            join(root, "public/media/loops", `lna-${pack}-${lang}-poster.webp`)
          )
        ).toBe(true);
        expect(
          existsSync(
            join(root, "public/media/loops", `lna-${pack}-${lang}-mobile.webm`)
          )
        ).toBe(false);
      }
    }
  });

  it("defers download (preload=none) with WebM then MP4 only", async () => {
    const { container } = renderWithIntl(<MixedBatchLoopVisual />);
    await act(async () => {});
    const figure = container.querySelector('[data-tile-loop="mixed-batch"]');
    expect(figure).toHaveClass("aspect-[32/15]");
    const video = container.querySelector(
      "[data-tile-loop-video]"
    ) as HTMLVideoElement;
    expect(video).toBeTruthy();
    expect(video.muted).toBe(true);
    expect(video.loop).toBe(true);
    expect(video.getAttribute("preload")).toBe("none");
    expect(video.getAttribute("autoplay")).toBeNull();
    const sourceEls = [...video.querySelectorAll("source")];
    expect(sourceEls).toHaveLength(2);
    expect(sourceEls[0].getAttribute("src")).toMatch(/\.webm$/);
    expect(sourceEls[0].getAttribute("media")).toBeNull();
    expect(sourceEls[1].getAttribute("src")).toMatch(/\.mp4$/);
    expect(HTMLMediaElement.prototype.load).toHaveBeenCalled();
  });

  it("serves FR packs on /fr and EN packs on /en for both tiles", async () => {
    const { container: enRoot, unmount } = renderWithIntl(
      <YourTemplateLoopVisual />
    );
    await act(async () => {});
    expect(enRoot.querySelector("source")?.getAttribute("src")).toContain(
      "lna-your-template-en"
    );
    unmount();

    const { container: frRoot } = renderWithIntl(<MixedBatchLoopVisual />, {
      locale: "fr",
    });
    await act(async () => {});
    expect(frRoot.querySelector("source")?.getAttribute("src")).toContain(
      "lna-mixed-batch-fr"
    );
    expect(
      screen.getByAltText(fr.home.bands.mixed.videoAlt)
    ).toBeInTheDocument();
  });

  it("shows a 32px pause control with keyboard-accessible label", async () => {
    const user = userEvent.setup();
    renderWithIntl(<YourTemplateLoopVisual />);
    await act(async () => {});
    const btn = screen.getByRole("button", {
      name: en.common.productLoop.pause,
    });
    expect(btn).toHaveClass("size-8");
    expect(btn).toHaveAttribute("data-tile-loop-pause");
    await user.click(btn);
    expect(
      screen.getByRole("button", { name: en.common.productLoop.play })
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("renders poster only when prefers-reduced-motion is set", async () => {
    reducedMotionState.current = true;
    const { container } = renderWithIntl(<MixedBatchLoopVisual />);
    await act(async () => {});
    expect(container.querySelector("[data-tile-loop-video]")).toBeNull();
    expect(container.querySelector("[data-tile-loop-pause]")).toBeNull();
    const poster = container.querySelector(
      "[data-tile-loop-poster]"
    ) as HTMLImageElement;
    expect(poster).toBeTruthy();
    expect(poster.alt).toBe(en.home.bands.mixed.videoAlt);
  });

  it("SSR markup keeps a fixed-ratio poster shell without autoplay", () => {
    const html = renderToString(withIntl(<YourTemplateLoopVisual />));
    expect(html).toMatch(/aspect-\[32\/15\]/);
    expect(html).toMatch(/data-tile-loop-poster/);
    expect(html).not.toMatch(/<video/i);
    expect(html).not.toMatch(/autoplay/i);
  });

  it("hydrates without replacing the fixed-ratio shell", async () => {
    const container = document.createElement("div");
    document.body.appendChild(container);
    container.innerHTML = renderToString(withIntl(<MixedBatchLoopVisual />));
    let root: Root | undefined;
    await act(async () => {
      root = hydrateRoot(container, withIntl(<MixedBatchLoopVisual />));
    });
    expect(
      container.querySelector('[data-tile-loop="mixed-batch"]')
    ).toHaveClass("aspect-[32/15]");
    await act(async () => {
      root?.unmount();
    });
    container.remove();
  });
});
