import { screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import {
  ProductLoop,
  PRODUCT_LOOP_IDS,
  productLoopSources,
} from "@/components/media/ProductLoop";
import { renderWithIntl } from "@/test/render";

const reducedMotionState = { current: false as boolean | null };
const videoSupportState = { current: true };
const mountedState = { current: true };

vi.mock("framer-motion", async () => {
  const actual =
    await vi.importActual<typeof import("framer-motion")>("framer-motion");
  return {
    ...actual,
    useReducedMotion: () => reducedMotionState.current,
  };
});

vi.mock("@/lib/use-has-mounted", () => ({
  useHasMounted: () => mountedState.current,
}));

vi.mock("@/components/media/detect-video-support", () => ({
  detectVideoSupport: () => videoSupportState.current,
}));

describe("ProductLoop (LNAW-140)", () => {
  beforeEach(() => {
    reducedMotionState.current = false;
    videoSupportState.current = true;
    mountedState.current = true;
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("is not VideoEmbed and builds locale animation paths for five Features loops", () => {
    expect(PRODUCT_LOOP_IDS).toEqual([
      "library",
      "extraction",
      "mapping",
      "export",
      "access",
    ]);
    const en = productLoopSources("en", "library");
    expect(en.webmSrc).toBe("/animations/en/library.webm");
    expect(en.mp4Src).toBe("/animations/en/library.mp4");
    expect(en.posterSrc).toBe("/animations/en/library-poster.webp");
    expect(en.gifSrc).toBe("/animations/en/library.gif");
  });

  it("renders muted looping autoplay video with WebM then MP4, poster, and pause", () => {
    const { container } = renderWithIntl(
      <ProductLoop
        {...productLoopSources("en", "extraction")}
        alt="Extraction loop"
      />
    );
    const video = container.querySelector(
      '[data-product-loop="video"]'
    ) as HTMLVideoElement;
    expect(video).toBeTruthy();
    expect(video.tagName).toBe("VIDEO");
    expect(video.muted).toBe(true);
    expect(video.loop).toBe(true);
    expect(video.autoplay).toBe(true);
    expect(video.playsInline).toBe(true);
    expect(video.getAttribute("poster")).toBe(
      "/animations/en/extraction-poster.webp"
    );
    expect(video.getAttribute("aria-label")).toBe("Extraction loop");
    const sources = video.querySelectorAll("source");
    expect(sources[0]).toHaveAttribute("src", "/animations/en/extraction.webm");
    expect(sources[0]).toHaveAttribute("type", "video/webm");
    expect(sources[1]).toHaveAttribute("src", "/animations/en/extraction.mp4");
    expect(sources[1]).toHaveAttribute("type", "video/mp4");

    const pause = screen.getByRole("button", { name: /Pause animation/i });
    expect(pause).toHaveAttribute("data-product-loop-pause");
    expect(pause).toHaveAttribute("aria-pressed", "false");
  });

  it("renders poster on the server / before hydration (no video start)", () => {
    mountedState.current = false;
    renderWithIntl(
      <ProductLoop
        {...productLoopSources("en", "library")}
        alt="Library still"
      />
    );
    const img = screen.getByAltText("Library still");
    expect(img).toHaveAttribute("data-product-loop", "still");
    expect(document.querySelector('[data-product-loop="video"]')).toBeNull();
    expect(document.querySelector("[data-product-loop-pause]")).toBeNull();
  });

  it("shows a static poster when prefers-reduced-motion is set", () => {
    reducedMotionState.current = true;
    renderWithIntl(
      <ProductLoop
        {...productLoopSources("fr", "mapping")}
        alt="Mapping still"
      />
    );
    const img = screen.getByAltText("Mapping still");
    expect(img.tagName).toBe("IMG");
    expect(img).toHaveAttribute("src", "/animations/fr/mapping-poster.webp");
    expect(img).toHaveAttribute("data-product-loop", "still");
    expect(document.querySelector('[data-product-loop="video"]')).toBeNull();
    expect(document.querySelector('[data-product-loop="gif"]')).toBeNull();
  });

  it("falls back to GIF only when video is unsupported and motion is allowed", () => {
    reducedMotionState.current = false;
    videoSupportState.current = false;

    renderWithIntl(
      <ProductLoop
        {...productLoopSources("en", "export")}
        alt="Export gif fallback"
      />
    );

    const img = screen.getByAltText("Export gif fallback");
    expect(img).toHaveAttribute("src", "/animations/en/export.gif");
    expect(img).toHaveAttribute("data-product-loop", "gif");
    expect(document.querySelector('[data-product-loop="video"]')).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /Pause animation/i }));
    expect(screen.getByAltText("Export gif fallback")).toHaveAttribute(
      "src",
      "/animations/en/export-poster.webp"
    );
  });
});
