import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import { Calendar, Clock, ArrowRight } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { AnimateIn } from "@/components/ui/animate-in";
import { getAllPosts } from "@/lib/blog";
import { pageAlternates, pageShareMeta } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "seo.blog" });
  const title = t("title");
  const description = t("description");
  return {
    title,
    description,
    alternates: pageAlternates(locale, "/blog"),
    ...pageShareMeta(locale, "/blog", { title, description }),
  };
}

export default async function BlogPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "blog" });

  const posts = getAllPosts(locale);

  return (
    <>
      {/* Hero */}
      <Section className="overflow-hidden pt-10 pb-12 md:pt-16 md:pb-12">
        <Container className="text-center">
          <AnimateIn>
            <h1 className="text-hero text-foreground text-balance">
              {t("hero.heading")}
            </h1>
          </AnimateIn>
          <AnimateIn delay={0.1}>
            <p className="text-lead mx-auto mt-4 max-w-2xl text-pretty">
              {t("hero.description")}
            </p>
          </AnimateIn>
        </Container>
      </Section>

      {/* Post Grid */}
      <Section className="pt-6 pb-10 md:pt-12 md:pb-16">
        <Container>
          {posts.length === 0 ? (
            <p className="text-muted-foreground text-center">
              {t("emptyState")}
            </p>
          ) : (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post, i) => (
                <AnimateIn key={post.slug} delay={0.1 * i}>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="group bg-card border-border hover:border-primary flex flex-col overflow-hidden rounded-none border shadow-none transition-colors"
                  >
                    {post.image && (
                      <div className="bg-muted relative aspect-[16/9] overflow-hidden">
                        <Image
                          src={post.image}
                          alt={post.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                    )}
                    <div className="flex flex-1 flex-col p-5">
                      <span className="text-primary text-xs font-semibold tracking-wide uppercase">
                        {post.category}
                      </span>
                      <h2 className="text-tile text-foreground group-hover:text-primary mt-2 leading-snug transition-colors">
                        {post.title}
                      </h2>
                      <p className="text-muted-foreground mt-2 line-clamp-2 text-sm">
                        {post.description}
                      </p>
                      <div className="text-muted-foreground mt-auto flex items-center gap-4 pt-4 text-xs">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="size-3" />
                          {new Date(post.date).toLocaleDateString(
                            locale === "fr" ? "fr-FR" : "en-US",
                            {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            }
                          )}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="size-3" />
                          {post.readingTime}
                        </span>
                      </div>
                    </div>
                  </Link>
                </AnimateIn>
              ))}
            </div>
          )}
        </Container>
      </Section>

      {/* RSS Link */}
      <Section className="py-6 md:py-12">
        <Container className="text-center">
          <a
            href={`/${locale}/feed.xml`}
            className="text-muted-foreground hover:text-primary inline-flex items-center gap-2 text-sm transition-colors"
          >
            {t("rssLink")}
            <ArrowRight className="size-3" />
          </a>
        </Container>
      </Section>
    </>
  );
}
