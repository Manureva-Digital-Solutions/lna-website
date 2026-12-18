import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import type { ReactElement } from "react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import {
  HERO_LOOP_MOBILE_MEDIA,
  HeroLoopVisual,
  heroLoopSources,
} from "@/components/landing/visuals/HeroLoopVisual";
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

describe("HeroLoopVisual (LNAW-157)", () => {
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

  it("exposes locale FR/EN desktop + mobile media packs under /media", () => {
    expect(heroLoopSources("fr")).toEqual({
      webmSrc: "/media/lna-hero-loop-v3-fr.webm",
      mp4Src: "/media/lna-hero-loop-v3-fr.mp4",
      mobileWebmSrc: "/media/lna-hero-loop-v3-fr-mobile.webm",
      mobileMp4Src: "/media/lna-hero-loop-v3-fr-mobile.mp4",
      posterSrc: "/media/lna-hero-loop-v3-fr-poster.webp",
    });
    expect(heroLoopSources("en").mobileWebmSrc).toBe(
      "/media/lna-hero-loop-v3-en-mobile.webm"
    );
    const root = process.cwd();
    for (const lang of ["fr", "en"] as const) {
      for (const ext of ["webm", "mp4"] as const) {
        expect(
          existsSync(
            join(root, "public/media", `lna-hero-loop-v3-${lang}.${ext}`)
          )
        ).toBe(true);
        expect(
          existsSync(
            join(root, "public/media", `lna-hero-loop-v3-${lang}-mobile.${ext}`)
          )
        ).toBe(true);
      }
      expect(
        existsSync(
          join(root, "public/media", `lna-hero-loop-v3-${lang}-poster.webp`)
        )
      ).toBe(true);
    }
  });

  it("keeps video shell off-screen with preload=none and no <source> (deferred)", async () => {
    stubIntersectionObserver(false);
    const { container } = renderWithIntl(<HeroLoopVisual />);
    await act(async () => {});

    const figure = container.querySelector("[data-hero-loop]");
    expect(figure).toHaveClass("aspect-[938/588]");
    expect(figure).toHaveAttribute("data-hero-loop-sources", "pending");

    const video = container.querySelector(
      "[data-hero-loop-video]"
    ) as HTMLVideoElement;
    expect(video).toBeTruthy();
    expect(video.muted).toBe(true);
    expect(video.loop).toBe(true);
    expect(video.getAttribute("playsinline")).not.toBeNull();
    expect(video.getAttribute("aria-hidden")).toBe("true");
    expect(video.getAttribute("autoplay")).toBeNull();
    expect(video.getAttribute("preload")).toBe("none");
    expect(video.querySelectorAll("source")).toHaveLength(0);
    expect(HTMLMediaElement.prototype.load).not.toHaveBeenCalled();
  });

  it("attaches mobile then desktop sources and calls load() once in view", async () => {
    const { container } = renderWithIntl(<HeroLoopVisual />);
    await act(async () => {});
    const figure = container.querySelector("[data-hero-loop]");
    expect(figure).toHaveAttribute("data-hero-loop-sources", "ready");
    const video = container.querySelector(
      "[data-hero-loop-video]"
    ) as HTMLVideoElement;
    const sourceEls = [...video.querySelectorAll("source")];
    expect(sourceEls).toHaveLength(4);
    expect(sourceEls[0].getAttribute("src")).toMatch(/-mobile\.webm$/);
    expect(sourceEls[0].getAttribute("media")).toBe(HERO_LOOP_MOBILE_MEDIA);
    expect(sourceEls[1].getAttribute("src")).toMatch(/-mobile\.mp4$/);
    expect(sourceEls[1].getAttribute("media")).toBe(HERO_LOOP_MOBILE_MEDIA);
    expect(sourceEls[2].getAttribute("src")).toMatch(/\.webm$/);
    expect(sourceEls[2].getAttribute("media")).toBeNull();
    expect(sourceEls[3].getAttribute("src")).toMatch(/\.mp4$/);
    expect(HTMLMediaElement.prototype.load).toHaveBeenCalled();
  });

  it("serves FR packs on /fr and EN packs on /en", async () => {
    const { container: enRoot, unmount } = renderWithIntl(<HeroLoopVisual />);
    await act(async () => {});
    expect(enRoot.querySelector("source")?.getAttribute("src")).toContain(
      "lna-hero-loop-v3-en"
    );
    unmount();

    const { container: frRoot } = renderWithIntl(<HeroLoopVisual />, {
      locale: "fr",
    });
    await act(async () => {});
    expect(frRoot.querySelector("source")?.getAttribute("src")).toContain(
      "lna-hero-loop-v3-fr"
    );
    expect(
      screen.getByAltText(fr.home.hero.visual.videoAlt)
    ).toBeInTheDocument();
  });

  it("shows a 32px pause control with keyboard-accessible label", async () => {
    const user = userEvent.setup();
    renderWithIntl(<HeroLoopVisual />);
    await act(async () => {});
    const btn = screen.getByRole("button", {
      name: en.common.productLoop.pause,
    });
    expect(btn).toHaveClass("size-8");
    expect(btn).toHaveAttribute("data-hero-loop-pause");
    await user.click(btn);
    expect(
      screen.getByRole("button", { name: en.common.productLoop.play })
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("renders poster only when prefers-reduced-motion is set", async () => {
    reducedMotionState.current = true;
    const { container } = renderWithIntl(<HeroLoopVisual />);
    await act(async () => {});
    expect(container.querySelector("[data-hero-loop-video]")).toBeNull();
    expect(container.querySelector("[data-hero-loop-pause]")).toBeNull();
    const poster = container.querySelector(
      "[data-hero-loop-poster]"
    ) as HTMLImageElement;
    expect(poster).toBeTruthy();
    expect(poster.alt).toBe(en.home.hero.visual.videoAlt);
  });

  it("SSR markup keeps a fixed-ratio poster shell without autoplay", () => {
    const html = renderToString(withIntl(<HeroLoopVisual />));
    expect(html).toMatch(/aspect-\[938\/588\]/);
    expect(html).toMatch(/data-hero-loop-poster/);
    expect(html).not.toMatch(/<video/i);
    expect(html).not.toMatch(/autoplay/i);
  });

  it("hydrates without replacing the fixed-ratio shell", async () => {
    const container = document.createElement("div");
    document.body.appendChild(container);
    container.innerHTML = renderToString(withIntl(<HeroLoopVisual />));
    let root: Root | undefined;
    await act(async () => {
      root = hydrateRoot(container, withIntl(<HeroLoopVisual />));
    });
    expect(container.querySelector("[data-hero-loop]")).toHaveClass(
      "aspect-[938/588]"
    );
    await act(async () => {
      root?.unmount();
    });
    container.remove();
  });
});
