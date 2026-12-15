import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { VideoEmbed } from "@/components/media/VideoEmbed";
import { renderWithIntl } from "@/test/render";

const reducedMotionState = { current: false as boolean | null };

vi.mock("framer-motion", async () => {
  const actual =
    await vi.importActual<typeof import("framer-motion")>("framer-motion");
  return {
    ...actual,
    useReducedMotion: () => reducedMotionState.current,
  };
});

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

describe("VideoEmbed", () => {
  beforeEach(() => {
    reducedMotionState.current = false;
    stubIntersectionObserver(true);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("shows poster + play control with no <video> until click", async () => {
    const { container } = renderWithIntl(
      <VideoEmbed
        webmSrc="/media/features/lna-product-screencast-en.webm"
        mp4Src="/media/features/lna-product-screencast-en.mp4"
        poster="/media/features/lna-product-screencast-en-poster.webp"
        title="Product demo"
      />
    );
    await act(async () => {});

    expect(container.querySelector("[data-video-embed]")).toHaveStyle({
      aspectRatio: "16 / 9",
    });
    expect(
      container.querySelector("[data-video-embed-poster]")
    ).toBeInTheDocument();
    expect(container.querySelector("video")).toBeNull();
    expect(
      screen.getByRole("button", { name: /Play Product demo/i })
    ).toBeInTheDocument();
  });

  it("mounts webm then mp4 and captions only after play", async () => {
    const user = userEvent.setup();
    const { container } = renderWithIntl(
      <VideoEmbed
        webmSrc="/media/features/demo.webm"
        mp4Src="/media/features/demo.mp4"
        poster="/media/features/demo-poster.webp"
        captionsSrc="/media/features/demo.vtt"
        captionsLang="en"
        captionsLabel="English"
        title="Product demo"
      />
    );

    await user.click(
      screen.getByRole("button", { name: /Play Product demo/i })
    );

    const video = container.querySelector(
      "[data-video-embed-player]"
    ) as HTMLVideoElement;
    expect(video).toBeTruthy();
    const sources = [...video.querySelectorAll("source")];
    expect(sources[0]?.getAttribute("src")).toMatch(/\.webm$/);
    expect(sources[1]?.getAttribute("src")).toMatch(/\.mp4$/);
    const track = video.querySelector("track");
    expect(track?.getAttribute("src")).toMatch(/\.vtt$/);
    expect(track?.getAttribute("kind")).toBe("captions");
  });

  it("does not use YouTube when self-hosted sources are provided", async () => {
    const user = userEvent.setup();
    const { container } = renderWithIntl(
      <VideoEmbed
        webmSrc="/media/features/demo.webm"
        mp4Src="/media/features/demo.mp4"
        poster="/media/features/demo-poster.webp"
        title="Product demo"
      />
    );
    await user.click(
      screen.getByRole("button", { name: /Play Product demo/i })
    );
    expect(container.querySelector("iframe")).toBeNull();
    expect(container.innerHTML).not.toMatch(/youtube\.com/);
  });
});
