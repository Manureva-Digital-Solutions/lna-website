import { describe, expect, it } from "vitest";
import { formatReadingTime, getAllPosts, getPostBySlug } from "@/lib/blog";
import fr from "../../messages/fr.json";
import en from "../../messages/en.json";

/** LNAW-154 — residual English on FR pages (blog read time, pricing, features TOC). */
describe("LNAW-154 FR residual English", () => {
  it("formats blog reading time in French as « N min de lecture »", () => {
    expect(formatReadingTime(2.2, "fr")).toBe("3 min de lecture");
    expect(formatReadingTime(0.4, "fr")).toBe("1 min de lecture");
    expect(formatReadingTime(3, "en")).toBe("3 min read");
    expect(fr.blog.readingTime).toBe("{minutes} min de lecture");
    expect(en.blog.readingTime).toBe("{minutes} min read");
  });

  it("serves localized readingTime on FR blog listing and detail posts", () => {
    for (const post of getAllPosts("fr")) {
      expect(post.readingTime).toMatch(/^\d+ min de lecture$/);
      expect(post.readingTime).not.toMatch(/min read/);
    }
    const five = getPostBySlug("five-signs-you-need-document-automation", "fr");
    expect(five?.readingTime).toMatch(/^\d+ min de lecture$/);
  });

  it("keeps Features TOC labels in French (LNAW-153 / LNAW-154)", () => {
    expect(fr.features.templateMapping.label).toBe(
      "Correspondance des modèles"
    );
    expect(fr.features.exportAudit.label).toBe("Export et audit");
    expect(fr.features.templateMapping.label).not.toMatch(/Mapping/);
    expect(fr.features.exportAudit.label).not.toMatch(/&/);
  });

  it("removes residual Mapping/chat English from FR pricing copy", () => {
    expect(fr.pricing.tiers.professional.features.f7).toBe(
      "Support prioritaire par e-mail et messagerie"
    );
    expect(fr.pricing.tiers.professional.features.f7).not.toMatch(/\bchat\b/i);
    expect(fr.pricing.comparison.rows.autoMapping).toBe(
      "Correspondance automatique par IA"
    );
    expect(fr.pricing.comparison.rows.autoMapping).not.toMatch(/mapping/i);
    expect(fr.pricing.comparison.rows.visualEditor).toBe(
      "Éditeur de correspondance visuelle"
    );
  });
});
