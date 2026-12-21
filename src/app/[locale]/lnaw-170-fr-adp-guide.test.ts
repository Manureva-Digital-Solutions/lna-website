import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { getFrGuide } from "@/lib/guides";
import { isFrOnlyPath, isFrOnlyRequestPath } from "@/lib/fr-only-routes";
import { pageCanonicalOnly, pageUrl } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import sitemap from "@/app/sitemap";

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

describe("LNAW-170 FR ADP comparison guide", () => {
  it("loads French guide content without front matter or HTML comments", () => {
    const page = getFrGuide("comparatif-assurance-emprunteur-excel");
    expect(page).not.toBeNull();
    expect(page!.title).toMatch(/comparatif d’assurance emprunteur/i);
    expect(page!.metaTitle).toBe(
      "Comparatif assurance emprunteur Excel : modèle | LNA"
    );
    expect(page!.metaTitle.length).toBeLessThanOrEqual(60);
    expect(page!.content).not.toMatch(/^---/);
    expect(page!.content).not.toMatch(/draft:\s*true/);
    expect(page!.content).not.toMatch(/<!--/);
    expect(page!.content).not.toMatch(/PRODUCT CHECK|PROPOSED PATH/);
    // draft: false lives in front matter (stripped from rendered content)
    const raw = read(
      "content/guides/fr/comparatif-assurance-emprunteur-excel.md"
    );
    expect(raw).toMatch(/draft:\s*false/);
    expect(page!.content).toContain(
      "/modele-comparatif-assurance-emprunteur.xlsx"
    );
    expect(page!.content).not.toContain(
      "/fr/guides/modele-comparatif-assurance-emprunteur.xlsx"
    );
    expect(page!.content).toContain("https://app.lnaflow.com/register");
    expect(page!.content).toContain("/fr/features");
    expect(page!.content).toContain("/fr/pricing");
    expect(
      page!.toc.some((item) => item.id === "telecharger-le-modele-excel")
    ).toBe(true);
  });

  it("exposes self-canonical only (no hreflang languages)", () => {
    const alt = pageCanonicalOnly(
      "fr",
      "/comparatif-assurance-emprunteur-excel"
    );
    expect(alt.canonical).toBe(
      `${SITE_URL}/fr/comparatif-assurance-emprunteur-excel`
    );
    expect(alt).not.toHaveProperty("languages");
    expect(pageUrl("fr", "/comparatif-assurance-emprunteur-excel")).toBe(
      alt.canonical
    );
  });

  it("gates EN with notFound and uses canonical-only metadata helper", () => {
    const page = read(
      "src/app/[locale]/comparatif-assurance-emprunteur-excel/page.tsx"
    );
    expect(page).toMatch(/locale !== "fr"/);
    expect(page).toMatch(/notFound\(\)/);
    expect(page).toMatch(/pageCanonicalOnly\(/);
    expect(page).not.toMatch(/pageAlternates\(/);
  });

  it("lists the guide once in the sitemap without alternates", () => {
    const entries = sitemap();
    const guide = entries.filter((e) =>
      e.url.endsWith("/fr/comparatif-assurance-emprunteur-excel")
    );
    expect(guide).toHaveLength(1);
    expect(guide[0].alternates).toBeUndefined();
    expect(
      entries.some((e) =>
        e.url.endsWith("/en/comparatif-assurance-emprunteur-excel")
      )
    ).toBe(false);
  });

  it("strips Link hreflang for the guide in middleware", () => {
    const mw = read("src/middleware.ts");
    expect(mw).toMatch(/isFrOnlyRequestPath/);
    expect(mw).toMatch(/headers\.delete\("link"\)/);
  });

  it("serves the Excel template from public/ with download headers", () => {
    const xlsx = join(
      root,
      "public/modele-comparatif-assurance-emprunteur.xlsx"
    );
    expect(existsSync(xlsx)).toBe(true);
    const magic = readFileSync(xlsx).subarray(0, 2).toString("binary");
    expect(magic).toBe("PK"); // zip/xlsx

    const nextConfig = read("next.config.ts");
    expect(nextConfig).toMatch(/modele-comparatif-assurance-emprunteur\.xlsx/);
    expect(nextConfig).toMatch(/Content-Disposition/);
    expect(nextConfig).toMatch(
      /application\/vnd\.openxmlformats-officedocument\.spreadsheetml\.sheet/
    );

    const robots = read("src/app/robots.ts");
    expect(robots).not.toMatch(/modele-comparatif|\.xlsx/);
  });

  it("recognizes FR-only path helpers", () => {
    expect(isFrOnlyPath("/comparatif-assurance-emprunteur-excel")).toBe(true);
    expect(isFrOnlyPath("/pricing")).toBe(false);
    expect(
      isFrOnlyRequestPath("/fr/comparatif-assurance-emprunteur-excel")
    ).toBe(true);
    expect(
      isFrOnlyRequestPath("/en/comparatif-assurance-emprunteur-excel")
    ).toBe(true);
    expect(isFrOnlyRequestPath("/fr/pricing")).toBe(false);
  });

  it("contains the guide layout at 390px (padding, H1 wrap, table scroll)", () => {
    const guide = read("src/components/guides/GuideDocument.tsx");
    expect(guide).toMatch(/guidePageWidth/);
    expect(guide).toMatch(/px-4/);
    expect(guide).toMatch(/min-\[672px\]:px-8/);
    expect(guide).toMatch(/min-w-0/);
    expect(guide).toMatch(/break-words/);
    expect(guide).toMatch(/text-hero/);
    expect(guide).toMatch(/text-balance/);

    const css = read("src/app/globals.css");
    expect(css).toMatch(/LNAW-170/);
    expect(css).toMatch(/\[data-guide-document\] table/);
    expect(css).toMatch(/overflow-x:\s*auto/);
  });

  it("hides the globe and locale switcher on the dedicated French guide", () => {
    const src = read("src/components/layout/language-switcher.tsx");
    const headerBlock = src.slice(
      src.indexOf("export function LanguageSwitcher"),
      src.indexOf("export function FooterLanguageSwitcher")
    );
    const footerBlock = src.slice(
      src.indexOf("export function FooterLanguageSwitcher")
    );
    expect(headerBlock).toMatch(/if \(frOnly\) return null/);
    expect(footerBlock).toMatch(/if \(frOnly\) return null/);
  });

  it("spans the Mode d’emploi disclaimer across columns A:B", () => {
    const xlsx = join(
      root,
      "public/modele-comparatif-assurance-emprunteur.xlsx"
    );
    const sheet = execFileSync(
      "unzip",
      ["-p", xlsx, "xl/worksheets/sheet2.xml"],
      { encoding: "utf8" }
    );
    expect(sheet).toMatch(/mergeCell[^>]*ref="A10:B10"/);
    expect(sheet).toMatch(/mergeCell[^>]*ref="A12:B12"/);
    expect(sheet).toContain(
      "Ce fichier est un outil de travail et ne constitue pas un conseil."
    );
    const comparatif = execFileSync(
      "unzip",
      ["-p", xlsx, "xl/worksheets/sheet1.xml"],
      { encoding: "utf8" }
    );
    expect(comparatif).toContain("B14*$B$6");
    expect(comparatif).toContain("MIN($B$15:$D$15)");
  });
});
