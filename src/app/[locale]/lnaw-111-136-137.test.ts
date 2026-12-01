import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import en from "../../../messages/en.json";
import fr from "../../../messages/fr.json";
import { localeOgImagePath } from "@/lib/og";

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

describe("LNAW-111 about team section", () => {
  it("uses discipline titles (no placeholders); icons removed in LNAW-143", () => {
    const about = read("src/app/[locale]/about/page.tsx");
    expect(about).toMatch(/teamKeys/);
    expect(about).not.toMatch(/teamIcons/);
    expect(about).not.toMatch(
      /BrainCircuit|LayoutTemplate|Building2|MapPinned/
    );
    expect(JSON.stringify(fr.about.team)).not.toMatch(/Membre de l'équipe/i);
    expect(JSON.stringify(en.about.team)).not.toMatch(/Team Member/i);
    for (const key of ["ai", "product", "enterprise", "delivery"] as const) {
      expect(fr.about.team[key].title.length).toBeGreaterThan(0);
      expect(en.about.team[key].title.length).toBeGreaterThan(0);
    }
  });
});

describe("LNAW-136 footer language listbox keyboard", () => {
  it("implements ArrowUp/ArrowDown, Escape, and option refs", () => {
    const src = read("src/components/layout/language-switcher.tsx");
    const block = src.slice(src.indexOf("FooterLanguageSwitcher"));
    expect(block).toMatch(/ArrowDown/);
    expect(block).toMatch(/ArrowUp/);
    expect(block).toMatch(/Escape/);
    expect(block).toMatch(/onListKeyDown/);
    expect(block).toMatch(/tabIndex=\{-1\}/);
  });
});

describe("LNAW-137 staging social previews", () => {
  it("keeps locale OG PNGs wired in layout (crawler 401 is nginx basic auth)", () => {
    const layout = read("src/app/[locale]/layout.tsx");
    expect(layout).toMatch(/localeOgImagePath/);
    expect(layout).toMatch(/summary_large_image/);
    expect(
      existsSync(join(root, "public", localeOgImagePath("fr").slice(1)))
    ).toBe(true);
    expect(
      existsSync(join(root, "public", localeOgImagePath("en").slice(1)))
    ).toBe(true);
  });
});
