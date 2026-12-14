import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

/**
 * LNAW-167 — staging basic auth 401 on /site.webmanifest.
 * Manifest fetches are credential-less unless crossorigin="use-credentials".
 */
describe("LNAW-167 webmanifest credentials", () => {
  it("ships a static site.webmanifest JSON with icons", () => {
    const path = join(root, "public/site.webmanifest");
    expect(existsSync(path)).toBe(true);
    const manifest = JSON.parse(read("public/site.webmanifest"));
    expect(manifest.name).toBe("LNA");
    expect(Array.isArray(manifest.icons)).toBe(true);
    expect(manifest.icons.length).toBeGreaterThan(0);
  });

  it("emits a credentialed manifest link (not bare metadata.manifest)", () => {
    const layout = read("src/app/[locale]/layout.tsx");
    expect(layout).toMatch(/rel=["']manifest["']/);
    expect(layout).toMatch(/href=["']\/site\.webmanifest["']/);
    expect(layout).toMatch(/crossOrigin=["']use-credentials["']/);
    // Next metadata.manifest only adds credentials on Vercel preview — avoid it.
    expect(layout).not.toMatch(/^\s*manifest:\s*["']\/site\.webmanifest["']/m);
  });

  it("does not exempt the manifest from staging basic auth in deploy scripts", () => {
    // Protection must stay intact — fix is credentials on the link, not nginx bypass.
    const deploy = read("scripts/deploy-vitrine.sh");
    expect(deploy).not.toMatch(/site\.webmanifest[\s\S]{0,80}auth_basic\s+off/);
  });
});
