import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import en from "../../../../messages/en.json";
import fr from "../../../../messages/fr.json";

/**
 * Rickroll placeholder removed; Features may wire VideoEmbed for a self-hosted
 * screencast (gated until media exists) — still no YouTube.
 */
describe("features page video", () => {
  const pageSource = readFileSync(resolve(__dirname, "page.tsx"), "utf8");

  it("wires VideoEmbed for self-hosted screencast with no YouTube", () => {
    expect(pageSource).toContain("VideoEmbed");
    expect(pageSource).toContain("featuresScreencastReady");
    expect(pageSource).toContain("featuresScreencastSources");
    expect(pageSource).toContain("data-features-screencast");
    expect(pageSource).not.toContain("dQw4w9WgXcQ");
    expect(pageSource).not.toContain("youtube.com");
  });

  it("keeps EN/FR screencast copy keys in sync", () => {
    expect(en.features.screencast.title.length).toBeGreaterThan(8);
    expect(fr.features.screencast.title.length).toBeGreaterThan(8);
    expect(en.features.screencast.captions).toBe("English");
    expect(fr.features.screencast.captions).toBe("Français");
    expect(Object.keys(en.features).sort()).toEqual(
      Object.keys(fr.features).sort()
    );
  });
});
