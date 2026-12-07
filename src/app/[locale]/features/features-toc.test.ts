import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import fr from "../../../../messages/fr.json";

/** LNAW-153 — Features TOC is typographic (no boxed tags); FR labels updated. */
describe("features TOC (LNAW-153)", () => {
  const pageSource = readFileSync(resolve(__dirname, "page.tsx"), "utf8");

  it("uses a typographic TOC without border boxes on nav links", () => {
    expect(pageSource).toContain("data-features-toc");
    // Boxed-tag pattern from pre-LNAW-153 must not return.
    expect(pageSource).not.toMatch(
      /href=\{`#\$\{featureIds\[key\]\}`\}[\s\S]*?border-border[\s\S]*?border px-/
    );
    expect(pageSource).toMatch(/data-features-toc[\s\S]*?justify-center/);
    expect(pageSource).toMatch(/data-features-toc[\s\S]*?mt-12 mb-0/);
    expect(pageSource).toMatch(/border-b pb-0\.5/);
    // Single rule only — border-b, not border-b + text-underline.
    expect(pageSource).toMatch(/data-features-toc[\s\S]*?no-underline/);
    expect(pageSource).not.toMatch(/data-features-toc[\s\S]*?hover:underline/);
  });

  it("uses FR TOC labels for template mapping and export/audit", () => {
    expect(fr.features.templateMapping.label).toBe(
      "Correspondance des modèles"
    );
    expect(fr.features.exportAudit.label).toBe("Export et audit");
  });
});
