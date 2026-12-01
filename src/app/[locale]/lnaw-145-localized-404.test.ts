import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import en from "../../../messages/en.json";
import fr from "../../../messages/fr.json";

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

describe("LNAW-145 localized 404 for unknown locale routes", () => {
  it("keeps the existing localized not-found with home + contact CTAs", () => {
    const nf = read("src/app/[locale]/not-found.tsx");
    expect(nf).toMatch(/getTranslations\(["']error["']\)/);
    expect(nf).toMatch(/notFound\.heading/);
    expect(nf).toMatch(/notFound\.goHome/);
    expect(nf).toMatch(/notFound\.contactSupport/);
    expect(nf).toMatch(/href=["']\/["']/);
    expect(nf).toMatch(/href=["']\/contact["']/);
    expect(fr.error.notFound.heading).toMatch(/introuvable/i);
    expect(en.error.notFound.heading).toMatch(/not found/i);
  });

  it("adds a locale catch-all that calls notFound()", () => {
    const catchAll = join(root, "src/app/[locale]/[...rest]/page.tsx");
    expect(existsSync(catchAll)).toBe(true);
    const src = readFileSync(catchAll, "utf8");
    expect(src).toMatch(/notFound\(\)/);
    // Catch-all only triggers notFound(); copy lives in [locale]/not-found.tsx
    expect(src).not.toMatch(/getTranslations/);
  });

  it("adds a root not-found that reuses the locale page (no from-scratch rewrite)", () => {
    const rootNf = read("src/app/not-found.tsx");
    expect(rootNf).toMatch(/from ["']\.\/\[locale\]\/not-found["']/);
    expect(rootNf).toMatch(/Header/);
    expect(rootNf).toMatch(/Footer/);
    expect(rootNf).toMatch(/defaultLocale/);
  });
});
