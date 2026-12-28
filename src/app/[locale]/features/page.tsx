import { ArrowRight, Check } from "lucide-react";
import { LinkButton } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { AnimateIn } from "@/components/ui/animate-in";
import { DemoModalTrigger } from "@/components/forms/DemoModalTrigger";
import { ProductLoop } from "@/components/media/ProductLoop";
import { VideoEmbed } from "@/components/media/VideoEmbed";
import {
  productLoopSources,
  type ProductLoopId,
} from "@/components/media/product-loop-sources";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { appUrls } from "@/lib/app-urls";
import {
  featuresScreencastCaptionsReady,
  featuresScreencastReady,
  featuresScreencastSources,
} from "@/lib/features-screencast";
import { pageAlternates, pageShareMeta } from "@/lib/seo";
import { ProofCards } from "@/components/landing/ProofCards";
import { hasFrProofMedia } from "@/components/media/fr-proof-media";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "seo.features" });
  const title = t("title");
  const description = t("description");
  return {
    title,
    description,
    alternates: pageAlternates(locale, "/features"),
    ...pageShareMeta(locale, "/features", { title, description }),
  };
}

const featureKeys = [
  "documentManagement",
  "dataExtraction",
  "templateMapping",
  "exportAudit",
] as const;
type FeatureKey = (typeof featureKeys)[number];

/** LNAW-143 — typographic Carbon index instead of Lucide icon tiles. */
function featureIndexLabel(index: number) {
  return String(index + 1).padStart(2, "0");
}

/** LNAW-138/140 — Carbon product loops (slots 3–7) via ProductLoop. */
const featureLoopIds: Record<FeatureKey, ProductLoopId> = {
  documentManagement: "library",
  dataExtraction: "extraction",
  templateMapping: "mapping",
  exportAudit: "export",
};

const featureIds: Record<FeatureKey, string> = {
  documentManagement: "document-management",
  dataExtraction: "data-extraction",
  templateMapping: "template-mapping",
  exportAudit: "export-audit",
};

const featureBulletCounts: Record<FeatureKey, number> = {
  documentManagement: 5,
  dataExtraction: 6,
  templateMapping: 6,
  exportAudit: 4,
};

const comparisonRowKeys = [
  "setup",
  "accuracy",
  "speed",
  "output",
  "scanned",
  "multiPage",
  "auditTrail",
  "scalability",
] as const;
type ComparisonRowKey = (typeof comparisonRowKeys)[number];

export default async function FeaturesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "features" });
  const tProofs = await getTranslations({
    locale,
    namespace: "home.howItWorks.proofs",
  });
  // Self-hosted screencast only when media pack is on disk.
  const screencastReady = featuresScreencastReady(locale);
  const screencast = screencastReady ? featuresScreencastSources(locale) : null;
  const screencastCaptions = screencastReady
    ? featuresScreencastCaptionsReady(locale)
    : false;

  return (
    <>
      {/* LNAW-151 — interior hero: pt 4rem / pb 3rem under fixed header */}
      <Section className="overflow-hidden pt-10 pb-6 md:pt-16 md:pb-6">
        <Container className="text-center">
          <AnimateIn>
            <h1 className="text-hero text-foreground mx-auto max-w-4xl text-balance">
              {t("hero.heading")}
            </h1>
          </AnimateIn>
          <AnimateIn delay={0.1}>
            <p className="text-lead mx-auto mt-4 max-w-3xl text-pretty">
              {t("hero.description")}
            </p>
          </AnimateIn>
          <AnimateIn delay={0.2}>
            {/* LNAW-164 — Start Trial + Book a Demo (modal); pricing stays tertiary. */}
            <div className="mt-6 flex w-full flex-col items-stretch justify-center gap-3 min-[480px]:flex-row min-[480px]:flex-wrap min-[480px]:items-center">
              <LinkButton
                size="lg"
                className="w-full px-6 min-[480px]:w-auto"
                href={appUrls.register}
              >
                {t("hero.ctaTrial")}
                <ArrowRight data-icon="inline-end" aria-hidden="true" />
              </LinkButton>
              <DemoModalTrigger className="w-full px-6 min-[480px]:w-auto">
                {t("hero.ctaDemo")}
              </DemoModalTrigger>
              <LinkButton
                variant="ghost"
                size="lg"
                className="w-full px-6 min-[480px]:w-auto"
                href="/pricing"
              >
                {t("hero.ctaPricing")} <ArrowRight className="ml-1 size-4" />
              </LinkButton>
            </div>
          </AnimateIn>
          {screencast ? (
            <AnimateIn delay={0.25}>
              <div
                data-features-screencast
                className="mx-auto mt-10 w-full max-w-4xl min-w-0"
              >
                <VideoEmbed
                  webmSrc={screencast.webmSrc}
                  mp4Src={screencast.mp4Src}
                  poster={screencast.posterSrc}
                  captionsSrc={
                    screencastCaptions ? screencast.captionsSrc : undefined
                  }
                  captionsLang={locale === "fr" ? "fr" : "en"}
                  captionsLabel={t("screencast.captions")}
                  title={t("screencast.title")}
                />
              </div>
            </AnimateIn>
          ) : null}
          {/* LNAW-153 — typographic TOC (no boxed tags). */}
          <AnimateIn delay={0.3}>
            <nav
              data-features-toc
              className="mt-12 mb-0 flex flex-wrap justify-center gap-x-6 gap-y-3"
              aria-label={t("navLabel")}
            >
              {featureKeys.map((key) => (
                <a
                  key={featureIds[key]}
                  href={`#${featureIds[key]}`}
                  className="text-foreground border-foreground/25 hover:border-foreground border-b pb-0.5 text-sm no-underline transition-colors"
                >
                  {t(`${key}.label`)}
                </a>
              ))}
              <a
                href="#user-management"
                className="text-foreground border-foreground/25 hover:border-foreground border-b pb-0.5 text-sm no-underline transition-colors"
              >
                {t("userManagement.label")}
              </a>
            </nav>
          </AnimateIn>
        </Container>
      </Section>

      {/* Standard Features */}
      {featureKeys.map((key, i) => {
        const bullets = Array.from(
          { length: featureBulletCounts[key] },
          (_, idx) => t(`${key}.bullet${idx + 1}`)
        );

        return (
          <Section
            key={key}
            id={featureIds[key]}
            className={`py-10 md:py-16 ${i % 2 === 1 ? "bg-gray-10" : ""}`}
          >
            <Container>
              <div
                className={`grid items-center gap-8 lg:grid-cols-2 lg:gap-12 ${i % 2 === 1 ? "lg:direction-rtl" : ""}`}
              >
                <AnimateIn
                  className={`min-w-0 ${i % 2 === 1 ? "lg:order-2" : ""}`}
                >
                  <p className="text-primary mb-3 font-mono text-sm font-semibold tracking-widest md:mb-4">
                    {featureIndexLabel(i)}
                  </p>
                  <h2 className="text-h2 text-foreground">
                    {t(`${key}.headline`)}
                  </h2>
                  <p className="text-body mt-3 md:mt-4">
                    {t(`${key}.description`)}
                  </p>
                  <ul className="mt-5 space-y-2.5 md:mt-6 md:space-y-3">
                    {bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="text-body flex items-start gap-3 text-sm"
                      >
                        <Check className="text-primary mt-0.5 size-4 shrink-0" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </AnimateIn>
                <AnimateIn
                  delay={0.2}
                  className={`min-w-0 overflow-hidden ${i % 2 === 1 ? "lg:order-1" : ""}`}
                >
                  <ProductLoop
                    {...productLoopSources(locale, featureLoopIds[key])}
                    alt={t(`${key}.headline`)}
                    width={1600}
                    height={1000}
                  />
                </AnimateIn>
              </div>
            </Container>
          </Section>
        );
      })}

      {/* User Management — distinct access mock (not library/dashboard) */}
      <Section id="user-management" className="py-10 md:py-16">
        <Container>
          <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
            <AnimateIn className="min-w-0">
              <p className="text-primary mb-3 font-mono text-sm font-semibold tracking-widest md:mb-4">
                {featureIndexLabel(featureKeys.length)}
              </p>
              <h2 className="text-h2 text-foreground">
                {t("userManagement.headline")}
              </h2>
              <p className="text-body mt-3 md:mt-4">
                {t("userManagement.description")}
              </p>
              <ul className="mt-5 space-y-2.5 md:mt-6 md:space-y-3">
                {[1, 2, 3, 4, 5].map((n) => (
                  <li key={n} className="flex items-start gap-3 text-sm">
                    <Check className="text-primary mt-0.5 size-4 shrink-0" />
                    <span>{t(`userManagement.bullet${n}`)}</span>
                  </li>
                ))}
              </ul>
            </AnimateIn>
            <AnimateIn delay={0.2} className="min-w-0 overflow-hidden">
              <ProductLoop
                {...productLoopSources(locale, "access")}
                alt={t("userManagement.headline")}
                width={1600}
                height={1000}
              />
            </AnimateIn>
          </div>
        </Container>
      </Section>

      {/* LNAW-189 — FR proof cards. */}
      {hasFrProofMedia(locale) ? (
        <Section id="proof-cards" className="py-10 md:py-16">
          <Container>
            <AnimateIn>
              <h2 className="text-h2 text-foreground mb-6 md:mb-10">
                {tProofs("heading")}
              </h2>
            </AnimateIn>
            <AnimateIn>
              <ProofCards />
            </AnimateIn>
          </Container>
        </Section>
      ) : null}

      {/* Comparison Table */}
      <Section className="bg-gray-10 border-border border-t py-10 md:py-16">
        <Container>
          <AnimateIn>
            <div className="mb-8 text-center md:mb-12">
              <p className="text-primary mb-2 text-sm font-semibold tracking-wider uppercase">
                {t("comparison.subheading")}
              </p>
              <h2 className="text-h2 text-foreground">
                {t("comparison.heading")}
              </h2>
            </div>
          </AnimateIn>
          <AnimateIn delay={0.1} className="max-w-full min-w-0">
            {/* LNAW-155 — stacked rows below 672px (no clipped 4-col scroll). */}
            <div
              data-features-comparison-stacked
              className="space-y-3 min-[672px]:hidden"
            >
              {comparisonRowKeys.map((rowKey: ComparisonRowKey) => (
                <div
                  key={rowKey}
                  className="border-border bg-background max-w-full min-w-0 border"
                >
                  <p className="border-border text-foreground border-b px-3 py-2.5 text-sm font-semibold">
                    {t(`comparison.rows.${rowKey}.feature`)}
                  </p>
                  <dl className="divide-border divide-y text-sm">
                    <div className="grid grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)] gap-3 px-3 py-2.5">
                      <dt className="text-muted-foreground">
                        {t("comparison.headerManual")}
                      </dt>
                      <dd className="text-foreground min-w-0 text-pretty">
                        {t(`comparison.rows.${rowKey}.manual`)}
                      </dd>
                    </div>
                    <div className="grid grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)] gap-3 px-3 py-2.5">
                      <dt className="text-muted-foreground">
                        {t("comparison.headerOcr")}
                      </dt>
                      <dd className="text-foreground min-w-0 text-pretty">
                        {t(`comparison.rows.${rowKey}.ocr`)}
                      </dd>
                    </div>
                    <div className="bg-gray-10 grid grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)] gap-3 px-3 py-2.5">
                      <dt className="text-primary font-semibold">
                        {t("comparison.headerLna")}
                      </dt>
                      <dd className="text-foreground min-w-0 font-medium text-pretty">
                        {t(`comparison.rows.${rowKey}.lna`)}
                      </dd>
                    </div>
                  </dl>
                </div>
              ))}
            </div>

            <div
              data-features-comparison-table
              className="hidden max-w-full min-w-0 overflow-x-auto min-[672px]:block"
            >
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-border border-b">
                    <th className="p-3 text-left font-semibold">
                      {t("comparison.headerFeature")}
                    </th>
                    <th className="text-muted-foreground p-3 text-center font-medium">
                      {t("comparison.headerManual")}
                    </th>
                    <th className="text-muted-foreground p-3 text-center font-medium">
                      {t("comparison.headerOcr")}
                    </th>
                    <th className="text-primary bg-gray-10 p-3 text-center font-semibold">
                      {t("comparison.headerLna")}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {comparisonRowKeys.map((rowKey: ComparisonRowKey) => (
                    <tr key={rowKey} className="border-b">
                      <td className="p-3 font-medium">
                        {t(`comparison.rows.${rowKey}.feature`)}
                      </td>
                      <td className="text-muted-foreground p-3 text-center">
                        {t(`comparison.rows.${rowKey}.manual`)}
                      </td>
                      <td className="text-muted-foreground p-3 text-center">
                        {t(`comparison.rows.${rowKey}.ocr`)}
                      </td>
                      <td className="bg-gray-10 p-3 text-center font-medium">
                        {t(`comparison.rows.${rowKey}.lna`)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-muted-foreground mt-5 text-center text-sm text-pretty">
              {t("comparison.footer")}
            </p>
          </AnimateIn>
        </Container>
      </Section>

      {/* Final CTA — mobile pad tighter; desktop keeps full section rhythm */}
      <Section className="bg-gray-10 border-border border-t py-10 md:py-16">
        <Container className="text-center">
          <AnimateIn>
            <h2 className="text-h2 text-foreground">{t("cta.heading")}</h2>
            <p className="text-body mx-auto mt-3 max-w-2xl text-pretty md:mt-4">
              {t("cta.description")}
            </p>
            <div className="mt-6 flex w-full flex-col items-stretch justify-center gap-3 min-[480px]:flex-row min-[480px]:items-center md:mt-8">
              <LinkButton
                size="lg"
                className="w-full min-[480px]:w-auto"
                href="/contact"
              >
                {t("cta.button")}
              </LinkButton>
              <LinkButton
                variant="outline"
                size="lg"
                className="w-full min-[480px]:w-auto"
                href="/pricing"
              >
                {t("hero.ctaPricing")} <ArrowRight className="size-4" />
              </LinkButton>
            </div>
          </AnimateIn>
        </Container>
      </Section>
    </>
  );
}
