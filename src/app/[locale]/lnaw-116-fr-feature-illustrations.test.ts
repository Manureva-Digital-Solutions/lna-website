import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

const SLOTS = ["library", "extraction", "mapping", "export", "access"] as const;

/**
 * LNAW-116 — French Features illustrations stay French; English stay English.
 * Features page serves locale packs via ProductLoop (LNAW-140).
 */
describe("LNAW-116 FR Features illustrations", () => {
  it("keeps Features ProductLoop locale-aware (FR packs on /fr, EN on /en)", () => {
    const page = read("src/app/[locale]/features/page.tsx");
    expect(page).toMatch(/productLoopSources\(locale,/);
    expect(page).not.toMatch(
      /illustrations\/screenshots\/(?:screenshot-|en\/)/
    );
    for (const slot of SLOTS) {
      expect(
        existsSync(join(root, "public/animations/fr", `${slot}-poster.webp`)),
        `fr/${slot}-poster`
      ).toBe(true);
      expect(
        existsSync(join(root, "public/animations/en", `${slot}-poster.webp`)),
        `en/${slot}-poster`
      ).toBe(true);
      expect(
        existsSync(
          join(
            root,
            "public/illustrations/screenshots/fr",
            `screenshot-${slot}.svg`
          )
        ),
        `fr svg ${slot}`
      ).toBe(true);
      expect(
        existsSync(
          join(
            root,
            "public/illustrations/screenshots/en",
            `screenshot-${slot}.svg`
          )
        ),
        `en svg ${slot}`
      ).toBe(true);
    }
  });

  it("embeds French UI chrome in FR SVGs (not English workspace copy)", () => {
    const frLibrary = read(
      "public/illustrations/screenshots/fr/screenshot-library.svg"
    );
    const frExtraction = read(
      "public/illustrations/screenshots/fr/screenshot-extraction.svg"
    );
    const frMapping = read(
      "public/illustrations/screenshots/fr/screenshot-mapping.svg"
    );
    const frExport = read(
      "public/illustrations/screenshots/fr/screenshot-export.svg"
    );

    expect(frLibrary).toMatch(/Espace documentaire/);
    expect(frLibrary).toMatch(/Devis assurance emprunteur/);
    expect(frLibrary).not.toMatch(/Document workspace|Loan insurance quote/);

    expect(frExtraction).toMatch(/Champs extraits/);
    expect(frExtraction).not.toMatch(/Extracted fields|Confidence score/);

    expect(frMapping).toMatch(/correspondance/i);
    expect(frMapping).not.toMatch(/\bmatching\b/i);

    expect(frExport).toMatch(/Export et audit|Piste d’audit|Piste d'audit/);
    expect(frExport).not.toMatch(/>Export</);
    expect(frExport).not.toMatch(/Audit trail|>WHO<|>WHEN</);
  });

  it("keeps English UI chrome on EN SVGs unchanged", () => {
    const enLibrary = read(
      "public/illustrations/screenshots/en/screenshot-library.svg"
    );
    const enMapping = read(
      "public/illustrations/screenshots/en/screenshot-mapping.svg"
    );
    expect(enLibrary).toMatch(/Document workspace/);
    expect(enLibrary).toMatch(/Loan insurance quote/);
    expect(enLibrary).not.toMatch(/Espace documentaire/);
    expect(enMapping).toMatch(/matching/i);
    expect(enMapping).not.toMatch(/correspondance/i);
  });
});
