import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { localeOgImagePath } from "@/lib/og";

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

describe("LNAW-122 share images still wired (unblock depends on LNAW-137)", () => {
  it("keeps locale OG PNGs and layout openGraph/twitter metadata", () => {
    const layout = read("src/app/[locale]/layout.tsx");
    expect(layout).toMatch(/localeOgImagePath/);
    expect(layout).toMatch(/summary_large_image/);
    expect(layout).toMatch(/width:\s*1200/);
    expect(layout).toMatch(/height:\s*630/);
    expect(
      existsSync(join(root, "public", localeOgImagePath("fr").slice(1)))
    ).toBe(true);
    expect(
      existsSync(join(root, "public", localeOgImagePath("en").slice(1)))
    ).toBe(true);
    expect(existsSync(join(root, "public/brand/og-default.svg"))).toBe(false);
  });
});

describe("LNAW-137 staging social-bot auth bypass", () => {
  it("ships apply script + lib with LinkedInBot map", () => {
    expect(
      existsSync(join(root, "scripts/apply-staging-social-bot-auth.sh"))
    ).toBe(true);
    expect(
      existsSync(join(root, "scripts/staging-social-bot-auth-lib.sh"))
    ).toBe(true);
    expect(
      existsSync(join(root, "scripts/test-staging-social-bot-auth.sh"))
    ).toBe(true);
    const lib = read("scripts/staging-social-bot-auth-lib.sh");
    expect(lib).toMatch(/\$staging_basic_auth/);
    expect(lib).toMatch(/LinkedInBot/);
    expect(lib).toMatch(/patch_staging_nginx_social_bot_auth/);
  });
});
