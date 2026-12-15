import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

const SLOTS = ["library", "extraction", "mapping", "export", "access"] as const;

/**
 * LNAW-138 — Features Carbon mocks FR/EN (slots 3–7). Static SVG+PNG first;
 * product-loop wiring is LNAW-140.
 */
describe("LNAW-138 Features Carbon mocks", () => {
  it("ships SVG + PNG 1×/2× under public/illustrations/screenshots/{fr,en}/", () => {
    for (const locale of ["fr", "en"] as const) {
      for (const slot of SLOTS) {
        const base = join(
          root,
          "public/illustrations/screenshots",
          locale,
          `screenshot-${slot}`
        );
        expect(existsSync(`${base}.svg`), `${locale}/${slot}.svg`).toBe(true);
        expect(existsSync(`${base}.png`), `${locale}/${slot}.png`).toBe(true);
        expect(existsSync(`${base}@2x.png`), `${locale}/${slot}@2x.png`).toBe(
          true
        );
      }
    }
  });

  it("wires ProductLoop for all five slots; access is distinct (LNAW-140)", () => {
    const page = read("src/app/[locale]/features/page.tsx");
    expect(page).toMatch(/ProductLoop/);
    expect(page).toMatch(/productLoopSources/);
    expect(page).toMatch(/documentManagement:\s*"library"/);
    expect(page).toMatch(/dataExtraction:\s*"extraction"/);
    expect(page).toMatch(/templateMapping:\s*"mapping"/);
    expect(page).toMatch(/exportAudit:\s*"export"/);
    expect(page).toMatch(/productLoopSources\(locale,\s*"access"\)/);
    expect(page).toMatch(/min-w-0/);
    expect(page).toMatch(/width=\{1600\}/);
    expect(page).toMatch(/height=\{1000\}/);
    expect(page).not.toMatch(/screenshot-dashboard/);
    // Product screencast may use VideoEmbed; still no YouTube.
    expect(page).not.toMatch(/youtube\.com|dQw4w9WgXcQ/);
  });

  it("keeps export audit file names from colliding with dates", () => {
    for (const locale of ["fr", "en"] as const) {
      const svg = read(
        `public/illustrations/screenshots/${locale}/screenshot-export.svg`
      );
      expect(svg).toMatch(/text-anchor="end"[^>]*>.*(mars|Mar)/);
      expect(svg).not.toMatch(/suivi-sante-2026\.xlsx/);
      expect(svg).toMatch(/suivi-sante\.xlsx/);
    }
  });

  it("keeps demo provenance captions and avoids REVIEW markers in mocks", () => {
    for (const locale of ["fr", "en"] as const) {
      const dir = join(root, "public/illustrations/screenshots", locale);
      for (const file of readdirSync(dir).filter((f) => f.endsWith(".svg"))) {
        const svg = readFileSync(join(dir, file), "utf8");
        expect(svg).not.toMatch(/\[REVIEW\]/);
        expect(svg).toMatch(/#14366F/);
      }
    }
    const enLibrary = read(
      "public/illustrations/screenshots/en/screenshot-library.svg"
    );
    const frLibrary = read(
      "public/illustrations/screenshots/fr/screenshot-library.svg"
    );
    expect(enLibrary).toMatch(/devis-lumina-2026\.pdf|Lumina/i);
    expect(frLibrary).toMatch(/devis-lumina-2026\.pdf|Lumina|Devis/i);
    expect(enLibrary).not.toMatch(/1\s*247|8\s*432|98[,.]7\s*%/);
    expect(frLibrary).not.toMatch(/1\s*247|8\s*432|98[,.]7\s*%/);
  });
});
