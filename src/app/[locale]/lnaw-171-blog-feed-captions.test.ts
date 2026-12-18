import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { getPostBySlug } from "@/lib/blog";
import { buildBlogFeedXml } from "@/lib/blog-feed";
import { SITE_URL } from "@/lib/site";
import en from "../../../messages/en.json";
import fr from "../../../messages/fr.json";

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

describe("LNAW-171 blog CTAs, locale links, RSS, EN copy, captions", () => {
  it("adds an end-of-article CTA using existing register + demo labels", () => {
    const page = read("src/app/[locale]/blog/[slug]/page.tsx");
    expect(page).toMatch(/BlogArticleCta/);

    const cta = read("src/components/blog/BlogArticleCta.tsx");
    expect(cta).toMatch(/appUrls\.register/);
    expect(cta).toMatch(/DemoModalTrigger/);
    expect(cta).toMatch(/home\.finalCta/);
    expect(en.home.finalCta.cta).toBe("Start free");
    expect(en.home.finalCta.ctaDemo).toBe("Book a Demo");
    expect(fr.home.finalCta.cta).toBe("Commencez gratuitement");
    expect(fr.home.finalCta.ctaDemo).toBe("Réserver une démo");
  });

  it("points five-signs feature links at locale-prefixed /features", () => {
    const enPost = getPostBySlug(
      "five-signs-you-need-document-automation",
      "en"
    );
    const frPost = getPostBySlug(
      "five-signs-you-need-document-automation",
      "fr"
    );
    expect(enPost?.content).toContain("](/en/features)");
    expect(enPost?.content).not.toContain("](/features)");
    expect(frPost?.content).toContain("](/fr/features)");
    expect(frPost?.content).not.toContain("](/features)");
  });

  it("emits locale-aware RSS item URLs that do not need a redirect", () => {
    const enFeed = buildBlogFeedXml("en");
    const frFeed = buildBlogFeedXml("fr");

    expect(enFeed).toMatch(
      /<language>(?:<!\[CDATA\[)?en(?:\]\]>)?<\/language>/
    );
    expect(frFeed).toMatch(
      /<language>(?:<!\[CDATA\[)?fr(?:\]\]>)?<\/language>/
    );
    expect(enFeed).toContain(`${SITE_URL}/en/blog/`);
    expect(frFeed).toContain(`${SITE_URL}/fr/blog/`);
    expect(enFeed).not.toMatch(
      new RegExp(`${SITE_URL.replace(/\./g, "\\.")}/blog/`)
    );
    expect(frFeed).not.toMatch(
      new RegExp(`${SITE_URL.replace(/\./g, "\\.")}/blog/`)
    );

    const blog = read("src/app/[locale]/blog/page.tsx");
    expect(blog).toMatch(/href=\{`\/\$\{locale\}\/feed\.xml`\}/);
  });

  it("localizes the EN condo sample row and drops homepage demo captions", () => {
    expect(en.home.useCases.condo.sampleItem).toBe("Common area maintenance");
    expect(fr.home.useCases.condo.sampleItem).toBe(
      "Entretien parties communes"
    );

    const listed = [
      "Same illustrative sheet as the hero",
      "Sample filenames for the hero demo",
      "Same sample values and fictional issuers",
      "Not a real client audit log",
      "Même feuille illustrative que le hero",
      "Noms de fichiers d'exemple pour la démo du hero",
      "Mêmes valeurs d'exemple et émetteurs fictifs",
      "Pas un journal d'audit client réel",
    ];
    const blob = JSON.stringify(en) + JSON.stringify(fr);
    for (const caption of listed) {
      expect(blob).not.toContain(caption);
    }

    expect(read("src/components/landing/BenefitBands.tsx")).not.toMatch(
      /provenance/
    );
    expect(
      read("src/components/landing/visuals/ExportHistoryVisual.tsx")
    ).not.toMatch(/provenance/);
  });
});
