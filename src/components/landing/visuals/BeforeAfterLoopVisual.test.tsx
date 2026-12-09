import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import type { ReactElement } from "react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import {
  BEFORE_AFTER_LOOP_MOBILE_MEDIA,
  BeforeAfterLoopVisual,
  beforeAfterLoopSources,
} from "@/components/landing/visuals/BeforeAfterLoopVisual";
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

describe("BeforeAfterLoopVisual (LNAW-160)", () => {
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

  it("exposes locale FR/EN desktop + mobile media packs under /media/loops", () => {
    expect(beforeAfterLoopSources("fr")).toEqual({
      webmSrc: "/media/loops/lna-before-after-fr.webm",
      mp4Src: "/media/loops/lna-before-after-fr.mp4",
      mobileWebmSrc: "/media/loops/lna-before-after-fr-mobile.webm",
      mobileMp4Src: "/media/loops/lna-before-after-fr-mobile.mp4",
      posterSrc: "/media/loops/lna-before-after-fr-poster.webp",
      mobilePosterSrc: "/media/loops/lna-before-after-fr-mobile-poster.webp",
    });
    expect(beforeAfterLoopSources("en").mobileWebmSrc).toBe(
      "/media/loops/lna-before-after-en-mobile.webm"
    );
    const root = process.cwd();
    for (const lang of ["fr", "en"] as const) {
      for (const ext of ["webm", "mp4"] as const) {
        expect(
          existsSync(
            join(root, "public/media/loops", `lna-before-after-${lang}.${ext}`)
          )
        ).toBe(true);
        expect(
          existsSync(
            join(
              root,
              "public/media/loops",
              `lna-before-after-${lang}-mobile.${ext}`
            )
          )
        ).toBe(true);
      }
      expect(
        existsSync(
          join(
            root,
            "public/media/loops",
            `lna-before-after-${lang}-poster.webp`
          )
        )
      ).toBe(true);
      expect(
        existsSync(
          join(
            root,
            "public/media/loops",
            `lna-before-after-${lang}-mobile-poster.webp`
          )
        )
      ).toBe(true);
    }
  });

  it("defers download (preload=none) and lists mobile then desktop sources", async () => {
    const { container } = renderWithIntl(<BeforeAfterLoopVisual />);
    await act(async () => {});
    const figure = container.querySelector("[data-before-after-loop]");
    expect(figure).toHaveClass("aspect-[480/940]");
    expect(figure).toHaveClass("min-[672px]:aspect-[920/500]");
    const video = container.querySelector(
      "[data-before-after-loop-video]"
    ) as HTMLVideoElement;
    expect(video).toBeTruthy();
    expect(video.muted).toBe(true);
    expect(video.loop).toBe(true);
    expect(video.getAttribute("playsinline")).not.toBeNull();
    expect(video.getAttribute("aria-hidden")).toBe("true");
    expect(video.getAttribute("autoplay")).toBeNull();
    expect(video.getAttribute("preload")).toBe("none");
    const sourceEls = [...video.querySelectorAll("source")];
    expect(sourceEls).toHaveLength(4);
    expect(sourceEls[0].getAttribute("src")).toMatch(/-mobile\.webm$/);
    expect(sourceEls[0].getAttribute("media")).toBe(
      BEFORE_AFTER_LOOP_MOBILE_MEDIA
    );
    expect(sourceEls[1].getAttribute("src")).toMatch(/-mobile\.mp4$/);
    expect(sourceEls[1].getAttribute("media")).toBe(
      BEFORE_AFTER_LOOP_MOBILE_MEDIA
    );
    expect(sourceEls[2].getAttribute("src")).toMatch(/\.webm$/);
    expect(sourceEls[2].getAttribute("media")).toBeNull();
    expect(sourceEls[3].getAttribute("src")).toMatch(/\.mp4$/);
    expect(HTMLMediaElement.prototype.load).toHaveBeenCalled();
  });

  it("serves FR packs on /fr and EN packs on /en", async () => {
    const { container: enRoot, unmount } = renderWithIntl(
      <BeforeAfterLoopVisual />
    );
    await act(async () => {});
    expect(enRoot.querySelector("source")?.getAttribute("src")).toContain(
      "lna-before-after-en"
    );
    unmount();

    const { container: frRoot } = renderWithIntl(<BeforeAfterLoopVisual />, {
      locale: "fr",
    });
    await act(async () => {});
    expect(frRoot.querySelector("source")?.getAttribute("src")).toContain(
      "lna-before-after-fr"
    );
    expect(
      screen.getByAltText(fr.home.bands.fields.videoAlt)
    ).toBeInTheDocument();
  });

  it("shows a 32px pause control with keyboard-accessible label", async () => {
    const user = userEvent.setup();
    renderWithIntl(<BeforeAfterLoopVisual />);
    await act(async () => {});
    const btn = screen.getByRole("button", {
      name: en.common.productLoop.pause,
    });
    expect(btn).toHaveClass("size-8");
    expect(btn).toHaveAttribute("data-before-after-loop-pause");
    await user.click(btn);
    expect(
      screen.getByRole("button", { name: en.common.productLoop.play })
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("renders poster only when prefers-reduced-motion is set", async () => {
    reducedMotionState.current = true;
    const { container } = renderWithIntl(<BeforeAfterLoopVisual />);
    await act(async () => {});
    expect(
      container.querySelector("[data-before-after-loop-video]")
    ).toBeNull();
    expect(
      container.querySelector("[data-before-after-loop-pause]")
    ).toBeNull();
    const poster = container.querySelector(
      "[data-before-after-loop-poster] img"
    ) as HTMLImageElement;
    expect(poster).toBeTruthy();
    expect(poster.alt).toBe(en.home.bands.fields.videoAlt);
  });

  it("SSR markup keeps a fixed-ratio poster shell without autoplay", () => {
    const html = renderToString(withIntl(<BeforeAfterLoopVisual />));
    expect(html).toMatch(/aspect-\[480\/940\]/);
    expect(html).toMatch(/min-\[672px\]:aspect-\[920\/500\]/);
    expect(html).toMatch(/data-before-after-loop-poster/);
    expect(html).not.toMatch(/<video/i);
    expect(html).not.toMatch(/autoplay/i);
  });

  it("hydrates without replacing the fixed-ratio shell", async () => {
    const container = document.createElement("div");
    document.body.appendChild(container);
    container.innerHTML = renderToString(withIntl(<BeforeAfterLoopVisual />));
    let root: Root | undefined;
    await act(async () => {
      root = hydrateRoot(container, withIntl(<BeforeAfterLoopVisual />));
    });
    expect(container.querySelector("[data-before-after-loop]")).toHaveClass(
      "aspect-[480/940]"
    );
    await act(async () => {
      root?.unmount();
    });
    container.remove();
  });
});
