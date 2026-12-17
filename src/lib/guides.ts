import fs from "fs";
import path from "path";
import matter from "gray-matter";

const GUIDES_DIR = path.join(process.cwd(), "content/guides");

export const FR_GUIDE_SLUGS = [
  "comparatif-assurance-emprunteur-excel",
] as const;

export type FrGuideSlug = (typeof FR_GUIDE_SLUGS)[number];

export interface GuideTocItem {
  id: string;
  title: string;
}

export interface GuidePage {
  slug: FrGuideSlug;
  title: string;
  metaTitle: string;
  metaDescription: string;
  author: string;
  date: string;
  dateLabel: string;
  toc: GuideTocItem[];
  content: string;
}

function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function extractToc(content: string): GuideTocItem[] {
  const toc: GuideTocItem[] = [];
  const h2Html = /<h2\s+id="([^"]+)">([^<]+)<\/h2>/g;
  let m: RegExpExecArray | null;
  while ((m = h2Html.exec(content)) !== null) {
    toc.push({ id: m[1], title: m[2].trim() });
  }
  if (toc.length > 0) return toc;

  for (const match of content.matchAll(/^## (.+)$/gm)) {
    const title = match[1].trim();
    toc.push({ id: slugify(title), title });
  }
  return toc;
}

/** Strip HTML comments so draft / PRODUCT CHECK notes never render. */
function stripHtmlComments(content: string): string {
  return content.replace(/<!--[\s\S]*?-->/g, "");
}

export function getFrGuide(slug: FrGuideSlug): GuidePage | null {
  const filePath = path.join(GUIDES_DIR, "fr", `${slug}.md`);
  if (!fs.existsSync(filePath)) return null;

  const raw = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(raw);
  const cleaned = stripHtmlComments(content).trim();

  return {
    slug,
    title: String(data.title ?? ""),
    metaTitle: String(data.metaTitle ?? data.title ?? ""),
    metaDescription: String(data.metaDescription ?? ""),
    author: String(data.author ?? ""),
    date: String(data.date ?? ""),
    dateLabel: String(data.dateLabel ?? data.date ?? ""),
    toc: extractToc(cleaned),
    content: cleaned,
  };
}

export function isFrGuideSlug(value: string): value is FrGuideSlug {
  return (FR_GUIDE_SLUGS as readonly string[]).includes(value);
}
