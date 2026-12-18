import RSS from "rss";
import { getAllPosts } from "@/lib/blog";
import { SITE_URL } from "@/lib/site";
import en from "../../messages/en.json";
import fr from "../../messages/fr.json";

export type FeedLocale = "fr" | "en";

const catalogs = { en, fr } as const;

/**
 * LNAW-171 — locale-prefixed RSS so item URLs return 200 in the feed language.
 */
export function buildBlogFeedXml(locale: FeedLocale): string {
  const posts = getAllPosts(locale);
  const seo = catalogs[locale].seo.blog;
  const blogPath = `/${locale}/blog`;

  const feed = new RSS({
    title: seo.title,
    description: seo.description,
    site_url: `${SITE_URL}${blogPath}`,
    feed_url: `${SITE_URL}/${locale}/feed.xml`,
    language: locale,
    pubDate: posts[0]?.date ? new Date(posts[0].date) : new Date(),
  });

  for (const post of posts) {
    feed.item({
      title: post.title,
      description: post.description,
      url: `${SITE_URL}/${locale}/blog/${post.slug}`,
      date: new Date(post.date),
      author: post.author,
      categories: [post.category],
    });
  }

  return feed.xml({ indent: true });
}

export function blogFeedResponse(locale: FeedLocale): Response {
  return new Response(buildBlogFeedXml(locale), {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
}

export function isFeedLocale(value: string): value is FeedLocale {
  return value === "fr" || value === "en";
}
