import fs from "node:fs";
import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Calendar, Clock, ArrowLeft } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { AnimateIn } from "@/components/ui/animate-in";
import { BlogArticle } from "@/components/blog/BlogArticle";
import { BlogArticleCta } from "@/components/blog/BlogArticleCta";
import { JsonLd } from "@/components/seo/json-ld";
import { getAllPosts, getPostBySlug } from "@/lib/blog";
import { lastModified } from "@/lib/lastmod";
import { ogLocale, pageAlternates, pageUrl } from "@/lib/seo";
import { articleGraph } from "@/lib/structured-data";

function postFile(slug: string, locale: string): string {
  const localized = `content/blog/${locale}/${slug}.mdx`;
  if (locale !== "en" && fs.existsSync(localized)) return localized;
  return `content/blog/${slug}.mdx`;
}

/** Later of the MDX commit date and the frontmatter publication date. */
function modifiedIso(slug: string, locale: string, published: string): string {
  const gitDate = lastModified([postFile(slug, locale)]);
  const publishedDate = published ? new Date(published) : null;
  if (gitDate && publishedDate && !Number.isNaN(publishedDate.getTime())) {
    return (gitDate > publishedDate ? gitDate : publishedDate).toISOString();
  }
  if (gitDate) return gitDate.toISOString();
  return published;
}

interface Props {
  params: Promise<{ slug: string; locale: string }>;
}

export async function generateStaticParams() {
  const posts = getAllPosts();
  const locales = ["en", "fr"];
  return locales.flatMap((locale) =>
    posts.map((post) => ({ locale, slug: post.slug }))
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, locale } = await params;
  setRequestLocale(locale);
  const post = getPostBySlug(slug, locale);
  if (!post) return {};
  const shareImage = post.ogImage ?? post.image;
  const images = shareImage ? [{ url: shareImage }] : [];
  // LNAW-172 — `<title>` / og:title may use a shorter seoTitle; H1 stays post.title.
  const seoTitle = post.seoTitle ?? post.title;
  return {
    title: `${seoTitle} — LNA Blog`,
    description: post.description,
    alternates: pageAlternates(locale, `/blog/${slug}`),
    openGraph: {
      title: seoTitle,
      description: post.description,
      url: pageUrl(locale, `/blog/${slug}`),
      locale: ogLocale(locale),
      images,
    },
    // Override layout twitter.images so posts keep their own share card (LNAW-122).
    twitter: {
      card: "summary_large_image",
      images: shareImage ? [shareImage] : [],
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug, locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "blog" });
  const post = getPostBySlug(slug, locale);
  if (!post) notFound();

  return (
    <>
      <JsonLd
        data={articleGraph(locale, {
          title: post.title,
          description: post.description,
          slug: post.slug,
          datePublished: post.date,
          dateModified: modifiedIso(post.slug, locale, post.date),
          author: post.author,
          image: post.ogImage ?? post.articleImage ?? post.image,
        })}
      />
      <Section className="overflow-hidden pt-6 pb-10 md:pt-12 md:pb-12">
        <Container>
          <AnimateIn>
            {/* Back link + article share Container gutters (no extra side inset) */}
            <div className="mb-6 flex justify-end">
              <Link
                href="/blog"
                className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-sm transition-colors"
              >
                <ArrowLeft className="size-3.5" />
                {t("backToBlog")}
              </Link>
            </div>

            <span className="text-primary mt-0 block text-xs font-semibold tracking-wide uppercase">
              {post.category}
            </span>
            <h1 className="text-hero text-foreground mt-3 text-balance">
              {post.title}
            </h1>
            <div className="text-muted-foreground mt-3 mb-5 flex flex-wrap items-center gap-4 text-sm">
              <span>{post.author}</span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="size-3.5" />
                {new Date(post.date).toLocaleDateString(
                  locale === "fr" ? "fr-FR" : "en-US",
                  {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  }
                )}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3.5" />
                {post.readingTime}
              </span>
            </div>
            {post.articleImage && (
              <div className="bg-muted relative mb-8 aspect-[16/9] w-full overflow-hidden">
                <Image
                  src={post.articleImage}
                  alt={post.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 960px"
                  priority
                />
              </div>
            )}
            <BlogArticle content={post.content} />
            <BlogArticleCta />
          </AnimateIn>
        </Container>
      </Section>

      <Section className="border-border border-t py-6 md:pt-10 md:pb-12">
        <Container>
          <Link
            href="/blog"
            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-sm transition-colors"
          >
            <ArrowLeft className="size-3.5" />
            {t("backToAll")}
          </Link>
        </Container>
      </Section>
    </>
  );
}
