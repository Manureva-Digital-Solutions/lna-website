import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import en from "../../../messages/en.json";
import fr from "../../../messages/fr.json";

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

describe("LNAW-12 follow-up: name Plausible in Privacy + Sub-processors", () => {
  it("names Plausible in Privacy §7 analytics copy (EN + FR)", () => {
    expect(en.privacy.s7.analyticsDesc).toMatch(/Plausible Analytics/i);
    expect(en.privacy.s7.analyticsDesc).toMatch(/accept analytics cookies/i);
    expect(fr.privacy.s7.analyticsDesc).toMatch(/Plausible Analytics/i);
    expect(fr.privacy.s7.analyticsDesc).toMatch(/cookies analytiques/i);
  });

  it("keeps Plausible naming on Privacy (Sub-processors final pack names Manureva)", () => {
    // Final legal pack (2026-11-30) names Manureva on Sub-processors; Plausible
    // disclosure for the marketing site remains in Privacy §7.
    const enPage = read("content/legal/en/sub-processors.md");
    const frPage = read("content/legal/fr/sub-processors.md");
    expect(enPage).toMatch(/Manureva Digital Solutions India Pvt Ltd/);
    expect(frPage).toMatch(/Manureva Digital Solutions India Pvt Ltd/);
    expect(en.privacy.s7.analyticsDesc).toMatch(/Plausible Analytics/i);
    expect(fr.privacy.s7.analyticsDesc).toMatch(/Plausible Analytics/i);
  });

  it("documents staging vs prod Plausible domain in .env.example", () => {
    const env = read(".env.example");
    expect(env).toMatch(/SEPARATE Plausible site\/domain for staging/i);
    expect(env).toMatch(/inlined at `next build`/i);
  });

  it("migrates legacy localStorage all/essential with fresh 182-day TTL", () => {
    const consent = read("src/components/integrations/CookieConsent.tsx");
    expect(consent).toMatch(/migrateLegacyConsent/);
    expect(consent).toMatch(/fresh.*182-day TTL|182-day TTL/i);
    expect(consent).toMatch(/do not.*re-prompt|no new prompt/i);
  });
});
