import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), "utf8");
const pub = (...parts: string[]) => join(root, "public", ...parts);

describe("LNAW-146 Repère site logo (header / footer)", () => {
  it("replaces brand logos with Repère lockup SVGs (viewBox ~199×64)", () => {
    for (const rel of ["brand/logo.svg", "brand/logo-white.svg"]) {
      const abs = pub(...rel.split("/"));
      expect(existsSync(abs), rel).toBe(true);
      const svg = readFileSync(abs, "utf8");
      expect(svg).toMatch(/viewBox="0 0 198\.98 64"/);
      // Old folded-corner document mark must be gone.
      expect(svg).not.toMatch(/Folded-corner document mark/);
      expect(svg).not.toMatch(/M6 6 H22 L30 14/);
    }
    const navy = read("public/brand/logo.svg");
    const white = read("public/brand/logo-white.svg");
    expect(navy).toMatch(/image\/png;base64,/);
    expect(white).toMatch(/image\/png;base64,/);
    expect(navy).not.toEqual(white);
  });

  it("sets header next/image to ~87×28 and keeps h-7 / h-6 heights", () => {
    const header = read("src/components/layout/header.tsx");
    expect(header).toMatch(/src="\/brand\/logo\.svg"/);
    expect(header).toMatch(/src="\/brand\/logo-white\.svg"/);
    expect(header).toMatch(/width=\{87\}/);
    expect(header).toMatch(/height=\{28\}/);
    expect(header).toMatch(/h-7 w-auto max-\[1055px\]:h-6/);
    expect(header).not.toMatch(/width=\{88\}/);
  });

  it("footer still uses logo-white.svg", () => {
    const footer = read("src/components/layout/footer.tsx");
    expect(footer).toMatch(/src="\/brand\/logo-white\.svg"/);
  });
});
