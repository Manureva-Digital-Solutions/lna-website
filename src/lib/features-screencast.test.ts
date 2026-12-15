import { describe, expect, it } from "vitest";
import {
  featuresScreencastReady,
  featuresScreencastSources,
} from "@/lib/features-screencast";

describe("featuresScreencastSources", () => {
  it("builds locale self-hosted paths under /media/features/", () => {
    expect(featuresScreencastSources("en")).toEqual({
      webmSrc: "/media/features/lna-product-screencast-en.webm",
      mp4Src: "/media/features/lna-product-screencast-en.mp4",
      posterSrc: "/media/features/lna-product-screencast-en-poster.webp",
      captionsSrc: "/media/features/lna-product-screencast-en.vtt",
    });
    expect(featuresScreencastSources("fr").webmSrc).toMatch(/-fr\.webm$/);
  });

  it("reports not ready until the media pack is dropped in", () => {
    // Pack is delivered separately; wiring must not 404 the Features hero.
    expect(featuresScreencastReady("en")).toBe(false);
    expect(featuresScreencastReady("fr")).toBe(false);
  });
});
