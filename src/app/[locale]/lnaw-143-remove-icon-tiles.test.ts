import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

describe("LNAW-143 remove icon tiles", () => {
  it("drops Lucide feature pastilles and uses typographic 01–05 indexes", () => {
    const features = read("src/app/[locale]/features/page.tsx");
    expect(features).not.toMatch(/featureIcons/);
    expect(features).not.toMatch(/FolderOpen|ScanLine|GitMerge|Download|Users/);
    expect(features).not.toMatch(/bg-primary\/10 text-primary mb-4/);
    expect(features).toMatch(/featureIndexLabel/);
    expect(features).toMatch(/padStart\(2,\s*"0"\)/);
  });

  it("drops About mission/values/team Lucide icons; keeps titles via messages", () => {
    const about = read("src/app/[locale]/about/page.tsx");
    expect(about).not.toMatch(/valueIcons|teamIcons/);
    expect(about).not.toMatch(
      /Target|Eye|ShieldCheck|Lightbulb|Sparkles|BrainCircuit|LayoutTemplate|Building2|MapPinned/
    );
    expect(about).toMatch(/missionVision\.mission\.title/);
    expect(about).toMatch(/values\.\$\{key\}\.title/);
    expect(about).toMatch(/team\.\$\{key\}\.title/);
    // CTA trailing arrow is fine; contact-column icons are out of scope
    expect(about).toMatch(/ArrowUpRight/);
  });

  it("leaves contact column line icons out of this ticket", () => {
    const contact = read("src/app/[locale]/contact/page.tsx");
    expect(contact).toMatch(/Mail|Clock|MapPin/);
  });
});
