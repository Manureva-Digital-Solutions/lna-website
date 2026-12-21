import { MDXRemote } from "next-mdx-remote/rsc";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { AnimateIn } from "@/components/ui/animate-in";
import { legalPageWidth } from "@/components/legal/LegalDocument";
import type { GuidePage } from "@/lib/guides";

/**
 * Match the mobile header gutter (16px) and keep the legal 32px gutter from
 * 672px up. `min-w-0` stops the comparison table from stretching the page.
 */
export const guidePageWidth = `${legalPageWidth} min-w-0 max-w-full px-4 min-[672px]:px-8`;

/**
 * LNAW-170 — long-form French ADP guide shell (legal prose + TOC, no PDF chrome).
 */
export function GuideDocument({
  page,
  onThisPage,
}: {
  page: GuidePage;
  onThisPage: string;
}) {
  return (
    <>
      <Section className="overflow-x-clip pt-10 pb-8 md:pt-20 md:pb-10">
        <Container className={guidePageWidth}>
          <AnimateIn className="min-w-0">
            <div className="mx-auto max-w-3xl min-w-0 text-center">
              <h1 className="text-hero text-foreground text-balance break-words">
                {page.title}
              </h1>
              {(page.author || page.dateLabel) && (
                <p className="text-body text-muted-foreground mt-5">
                  {[page.author && `Par ${page.author}`, page.dateLabel]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              )}
            </div>
          </AnimateIn>
        </Container>
      </Section>

      <Section className="border-gray-20 border-t pt-8 pb-12 md:pt-14 md:pb-32">
        <Container className={guidePageWidth}>
          <div className="grid min-w-0 items-start gap-10 lg:grid-cols-[220px_1fr] lg:gap-16">
            <AnimateIn className="min-w-0">
              <nav
                className="border-gray-20 mb-2 min-w-0 border-b pb-8 lg:sticky lg:top-24 lg:mb-0 lg:border-b-0 lg:pb-0"
                aria-label={onThisPage}
              >
                <p className="text-foreground mb-4 text-xs font-semibold tracking-widest uppercase">
                  {onThisPage}
                </p>
                <ul className="grid min-w-0 gap-2.5">
                  {page.toc.map((item) => (
                    <li key={item.id} className="min-w-0">
                      <a
                        href={`#${item.id}`}
                        className="text-gray-70 hover:text-foreground focus-visible:outline-primary block text-sm leading-5 break-words transition-colors hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                      >
                        {item.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </AnimateIn>

            <AnimateIn delay={0.08} className="max-w-full min-w-0">
              <article
                data-guide-document
                className="prose prose-neutral prose-headings:scroll-mt-28 prose-headings:font-normal prose-headings:text-foreground prose-h2:mt-12 prose-h2:mb-4 prose-h2:text-[1.75rem] prose-h2:leading-9 prose-h2:font-normal first:prose-h2:mt-0 prose-h3:mt-8 prose-h3:mb-3 prose-h3:text-xl prose-h3:leading-7 prose-h3:font-normal prose-p:my-4 prose-p:text-base prose-p:leading-6 prose-p:text-gray-70 prose-li:my-1.5 prose-li:text-base prose-li:leading-6 prose-li:text-gray-70 prose-ul:my-4 prose-ol:my-4 prose-strong:font-semibold prose-strong:text-foreground prose-a:text-primary prose-a:font-normal prose-a:no-underline hover:prose-a:underline prose-hr:my-10 prose-hr:border-gray-20 prose-table:my-6 prose-table:w-full prose-table:border-collapse prose-table:text-sm prose-th:border prose-th:border-gray-20 prose-th:bg-gray-10 prose-th:px-3 prose-th:py-2.5 prose-th:text-left prose-th:font-semibold prose-th:text-foreground prose-td:border prose-td:border-gray-20 prose-td:px-3 prose-td:py-2.5 prose-td:align-top prose-td:text-gray-70 prose-code:font-mono prose-code:text-[0.875em] prose-code:text-foreground prose-code:before:content-none prose-code:after:content-none prose-code:break-all max-w-full min-w-0 font-sans break-words"
              >
                <MDXRemote source={page.content} />
              </article>
            </AnimateIn>
          </div>
        </Container>
      </Section>
    </>
  );
}
