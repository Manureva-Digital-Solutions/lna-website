"use client";

import { Fragment, useState } from "react";
import {
  Check,
  Minus,
  ChevronDown,
  Shield,
  CreditCard,
  Clock,
  Sparkles,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { LinkButton } from "@/components/ui/button";
import { DemoModalTrigger } from "@/components/forms/DemoModalTrigger";
import { ANALYTICS_EVENTS, trackEvent } from "@/lib/analytics";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { AnimateIn } from "@/components/ui/animate-in";
import { registerUrl, type RegisterPlan } from "@/lib/app-urls";
import { cn } from "@/lib/utils";

/* ─── Cell renderer ──────────────────────────────────────── */

type CellValue = string | boolean;

function CellContent({
  value,
  align = "center",
}: {
  value: CellValue;
  align?: "center" | "start";
}) {
  const iconAlign = align === "center" ? "mx-auto" : "shrink-0";
  if (value === true) {
    return <Check className={cn("text-status-high size-5", iconAlign)} />;
  }
  if (value === false) {
    return (
      <Minus className={cn("text-muted-foreground/40 size-5", iconAlign)} />
    );
  }
  return (
    <span
      className={cn(
        "text-sm font-medium text-pretty",
        align === "center" && "text-center"
      )}
    >
      {value}
    </span>
  );
}

/* ─── Main component ─────────────────────────────────────── */

export function PricingContent() {
  const t = useTranslations("pricing");
  const [annual, setAnnual] = useState(true);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  function toggleFaq(index: number) {
    setOpenFaq(openFaq === index ? null : index);
  }

  function handleFaqKeyDown(e: React.KeyboardEvent, index: number) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleFaq(index);
    }
  }

  /* ─── Tier data ──────────────────────────────────────────── */

  const tierKeys = ["starter", "professional", "high", "enterprise"] as const;
  const billing = annual ? "annual" : "monthly";

  const tiers = tierKeys.map((key) => {
    // Enterprise is the only sales-led tier: no public price, Contact Sales CTA.
    // Basic, Professional and High are self-serve, all VAT included (TTC).
    const isContactSales = key === "enterprise";
    const featureObj = t.raw(`tiers.${key}.features`) as Record<string, string>;
    const features = Object.values(featureObj);
    return {
      key,
      name: t(`tiers.${key}.name`),
      tagline: t(`tiers.${key}.tagline`),
      monthlyPrice: isContactSales ? null : t(`tiers.${key}.priceMonthly`),
      annualPrice: isContactSales ? null : t(`tiers.${key}.priceAnnual`),
      annualSavings: isContactSales ? null : t(`tiers.${key}.savings`),
      priceLabel: isContactSales ? t(`tiers.${key}.price`) : null,
      priceDescription: isContactSales
        ? t(`tiers.${key}.priceDescription`)
        : null,
      badge: key === "professional" ? t("tiers.professional.badge") : null,
      cta: t(`tiers.${key}.cta`),
      // Self-serve tiers keep the chosen plan on the product register URL;
      // Enterprise stays an explicit Contact Sales path.
      ctaHref: isContactSales
        ? "/contact"
        : registerUrl({ plan: key as RegisterPlan, billing }),
      ctaMicrocopy: t(`tiers.${key}.microcopy`),
      features,
      isContactSales,
    };
  });

  /* ─── Trust signals ──────────────────────────────────────── */

  const trustIcons = [Clock, CreditCard, Shield];
  const trustKeys = ["t1", "t2", "t3"] as const;
  const trustSignals = trustKeys.map((key, i) => ({
    icon: trustIcons[i],
    text: t(`trust.${key}`),
  }));

  /* ─── Comparison table data ──────────────────────────────── */

  interface ComparisonRow {
    feature: string;
    starter: CellValue;
    professional: CellValue;
    high?: CellValue;
    enterprise: CellValue;
  }

  interface ComparisonCategory {
    category: string;
    rows: ComparisonRow[];
  }

  const comparisonData: ComparisonCategory[] = [
    {
      category: t("comparison.categories.documentsStorage"),
      rows: [
        {
          feature: t("comparison.rows.docsPerMonth"),
          starter: t("comparison.values.starter500"),
          professional: t("comparison.values.pro5000"),
          high: t("comparison.values.high20000"),
          enterprise: t("comparison.values.unlimited"),
        },
        {
          feature: t("comparison.rows.storage"),
          starter: t("comparison.values.starter5gb"),
          professional: t("comparison.values.pro50gb"),
          high: t("comparison.values.high250gb"),
          enterprise: t("comparison.values.custom"),
        },
        {
          feature: t("comparison.rows.userSeats"),
          starter: t("comparison.values.starter3seats"),
          professional: t("comparison.values.pro15seats"),
          high: t("comparison.values.high50seats"),
          enterprise: t("comparison.values.unlimited"),
        },
      ],
    },
    {
      category: t("comparison.categories.documentManagement"),
      rows: [
        {
          feature: t("comparison.rows.multiFileUpload"),
          starter: true,
          professional: true,
          enterprise: true,
        },
        {
          feature: t("comparison.rows.autoClassification"),
          starter: true,
          professional: true,
          enterprise: true,
        },
        {
          feature: t("comparison.rows.ocrScanned"),
          starter: true,
          professional: true,
          enterprise: true,
        },
        {
          feature: t("comparison.rows.duplicateDetection"),
          starter: true,
          professional: true,
          enterprise: true,
        },
        {
          feature: t("comparison.rows.fullTextSearch"),
          starter: true,
          professional: true,
          enterprise: true,
        },
      ],
    },
    {
      category: t("comparison.categories.dataExtraction"),
      rows: [
        {
          feature: t("comparison.rows.schemaFree"),
          starter: true,
          professional: true,
          enterprise: true,
        },
        {
          feature: t("comparison.rows.entityDetection"),
          starter: true,
          professional: true,
          enterprise: true,
        },
        {
          feature: t("comparison.rows.multiPageTable"),
          starter: true,
          professional: true,
          enterprise: true,
        },
        {
          feature: t("comparison.rows.confidenceScoring"),
          starter: true,
          professional: true,
          enterprise: true,
        },
        {
          feature: t("comparison.rows.batchProcessing"),
          starter: true,
          professional: true,
          enterprise: true,
        },
        {
          feature: t("comparison.rows.errorRecovery"),
          starter: true,
          professional: true,
          enterprise: true,
        },
      ],
    },
    {
      category: t("comparison.categories.templateMapping"),
      rows: [
        {
          feature: t("comparison.rows.excelTemplate"),
          starter: true,
          professional: true,
          enterprise: true,
        },
        {
          feature: t("comparison.rows.autoMapping"),
          starter: true,
          professional: true,
          enterprise: true,
        },
        {
          feature: t("comparison.rows.visualEditor"),
          starter: true,
          professional: true,
          enterprise: true,
        },
        {
          feature: t("comparison.rows.templateLibrary"),
          starter: false,
          professional: true,
          enterprise: true,
        },
      ],
    },
    {
      category: t("comparison.categories.export"),
      rows: [
        {
          feature: t("comparison.rows.formatPreserving"),
          starter: true,
          professional: true,
          enterprise: true,
        },
        {
          feature: t("comparison.rows.exportPreview"),
          starter: true,
          professional: true,
          enterprise: true,
        },
        {
          feature: t("comparison.rows.auditTrail"),
          starter: true,
          professional: true,
          enterprise: true,
        },
        {
          feature: t("comparison.rows.batchExport"),
          starter: false,
          professional: true,
          enterprise: true,
        },
      ],
    },
    {
      category: t("comparison.categories.userManagement"),
      rows: [
        {
          feature: t("comparison.rows.rbac"),
          starter: true,
          professional: true,
          enterprise: true,
        },
        {
          feature: t("comparison.rows.orgAccounts"),
          starter: true,
          professional: true,
          enterprise: true,
        },
      ],
    },
    {
      category: t("comparison.categories.support"),
      rows: [
        {
          feature: t("comparison.rows.emailSupport"),
          starter: true,
          professional: true,
          enterprise: true,
        },
        {
          feature: t("comparison.rows.prioritySupport"),
          starter: false,
          professional: true,
          enterprise: true,
        },
        {
          feature: t("comparison.rows.dedicatedManager"),
          starter: false,
          professional: false,
          enterprise: true,
        },
        {
          feature: t("comparison.rows.onboarding"),
          starter: false,
          professional: false,
          enterprise: true,
        },
        {
          feature: t("comparison.rows.slaGuarantee"),
          starter: false,
          professional: false,
          enterprise: true,
        },
      ],
    },
    {
      category: t("comparison.categories.deployment"),
      rows: [
        {
          feature: t("comparison.rows.cloudHosted"),
          starter: true,
          professional: true,
          enterprise: true,
        },
        {
          feature: t("comparison.rows.customApi"),
          starter: false,
          professional: false,
          enterprise: true,
        },
      ],
    },
  ];

  /* ─── FAQ data ───────────────────────────────────────────── */

  const faqKeys = ["q1", "q2", "q3", "q4", "q5", "q6", "q7", "q8"] as const;
  const faqs = faqKeys.map((key) => ({
    question: t(`faq.${key}.question`),
    answer: t(`faq.${key}.answer`),
  }));

  /* ─── CTA trust signals ──────────────────────────────────── */

  const ctaTrustSignals = trustKeys.map((key) => t(`trust.${key}`));

  return (
    <>
      {/* ── Billing Toggle ── */}
      <Section className="py-0 md:py-0">
        <Container>
          <AnimateIn delay={0.2}>
            <div className="flex flex-col items-center gap-3">
              <div
                className="border-border inline-flex items-center border"
                role="group"
              >
                <button
                  onClick={() => setAnnual(false)}
                  className={cn(
                    "rounded-none px-5 py-2 text-sm font-normal transition-colors",
                    !annual
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-gray-10 hover:text-foreground"
                  )}
                >
                  {t("billing.monthly")}
                </button>
                <button
                  onClick={() => setAnnual(true)}
                  className={cn(
                    "rounded-none px-5 py-2 text-sm font-normal transition-colors",
                    annual
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-gray-10 hover:text-foreground"
                  )}
                >
                  {t("billing.annual")}
                </button>
              </div>
              {annual && (
                <span
                  data-billing-savings
                  className="bg-gray-10 text-primary border-gray-20 inline-flex items-center gap-1 rounded-none border px-3 py-1 text-xs font-normal"
                >
                  <Sparkles className="size-3" />
                  {t("billing.savings")}
                </span>
              )}
              <p className="text-muted-foreground text-xs">
                {t("billing.taxNote")}
              </p>
              <p className="text-muted-foreground max-w-xl text-center text-xs">
                {t("billing.sellerNote")}
              </p>
            </div>
          </AnimateIn>
        </Container>
      </Section>

      {/* ── Tier Cards ── LNAW-153: keep comparison close (24–40px well, not md:pb-24). */}
      <Section data-pricing-tiers className="py-6 md:py-8">
        <Container>
          {/* 4-col only from 1312: at ~1040 (lg) FR “Commencez gratuitement”
              overflows nowrap CTAs inside p-6/p-8 cards. */}
          <div className="mx-auto grid max-w-7xl gap-8 min-[1312px]:grid-cols-4 sm:grid-cols-2">
            {tiers.map((tier, i) => {
              const isPro = tier.key === "professional";
              return (
                <AnimateIn key={tier.key} delay={0.1 * i}>
                  <div
                    className={cn(
                      "bg-card border-border relative flex flex-col rounded-none border p-6 shadow-none min-[1312px]:p-8",
                      isPro && "border-primary"
                    )}
                  >
                    {tier.badge && (
                      <div className="bg-primary text-primary-foreground absolute -top-3 left-1/2 -translate-x-1/2 rounded-none px-4 py-1 text-xs font-semibold">
                        {tier.badge}
                      </div>
                    )}

                    <h3 className="text-tile text-foreground">{tier.name}</h3>
                    <p className="text-muted-foreground mt-1 text-sm">
                      {tier.tagline}
                    </p>

                    <div className="mt-6">
                      {!tier.isContactSales ? (
                        <>
                          <span className="text-h2 text-foreground">
                            {annual ? tier.annualPrice : tier.monthlyPrice}
                          </span>
                          <span className="text-muted-foreground text-sm">
                            {t("perMonth")}
                          </span>
                          {annual && tier.annualSavings && (
                            <p className="text-primary mt-1 text-xs font-medium">
                              {tier.annualSavings}
                            </p>
                          )}
                        </>
                      ) : (
                        <>
                          <span className="text-h2 text-foreground">
                            {tier.priceLabel}
                          </span>
                          <p className="text-muted-foreground mt-1 text-xs">
                            {tier.priceDescription}
                          </p>
                        </>
                      )}
                    </div>

                    <LinkButton
                      className="mt-6 w-full whitespace-normal"
                      variant={isPro ? "default" : "outline"}
                      href={tier.ctaHref}
                      onClick={() =>
                        trackEvent(ANALYTICS_EVENTS.pricingCta, {
                          tier: tier.key,
                          href: tier.ctaHref,
                        })
                      }
                    >
                      {tier.cta}
                    </LinkButton>
                    <p className="text-muted-foreground mt-2 text-center text-xs">
                      {tier.ctaMicrocopy}
                    </p>

                    <ul className="mt-6 space-y-2.5 border-t pt-6">
                      {tier.features.map((f) => (
                        <li key={f} className="flex items-start gap-2 text-sm">
                          <Check className="text-status-high mt-0.5 size-4 shrink-0" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </AnimateIn>
              );
            })}
          </div>
        </Container>
      </Section>

      {/* ── Trust Signals ── */}
      <Section className="py-4 md:py-5">
        <Container>
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm">
            {trustSignals.map(({ icon: Icon, text }) => (
              <span
                key={text}
                className="text-muted-foreground inline-flex items-center gap-2"
              >
                <Icon className="size-4" />
                {text}
              </span>
            ))}
          </div>
        </Container>
      </Section>

      {/* ── Comparison Table ── */}
      <Section data-pricing-comparison className="py-6 md:py-8">
        <Container>
          <AnimateIn>
            <h2 className="text-h2 text-foreground mb-8 text-center">
              {t("comparison.heading")}
            </h2>
          </AnimateIn>
          <AnimateIn delay={0.1} className="max-w-full min-w-0">
            {/* LNAW-155 — one plan stack below 672px (no clipped 5-col scroll). */}
            <div
              data-pricing-comparison-stacked
              className="space-y-4 min-[672px]:hidden"
            >
              {(
                [
                  {
                    key: "starter" as const,
                    label: t("comparison.headerStarter"),
                    highlight: false,
                  },
                  {
                    key: "professional" as const,
                    label: t("comparison.headerProfessional"),
                    highlight: true,
                  },
                  {
                    key: "high" as const,
                    label: t("comparison.headerHigh"),
                    highlight: false,
                  },
                  {
                    key: "enterprise" as const,
                    label: t("comparison.headerEnterprise"),
                    highlight: false,
                  },
                ] as const
              ).map((plan) => (
                <div
                  key={plan.key}
                  className={cn(
                    "border-border bg-background max-w-full min-w-0 border",
                    plan.highlight && "border-primary"
                  )}
                >
                  <h3
                    className={cn(
                      "border-border border-b px-3 py-2.5 text-sm font-semibold",
                      plan.highlight && "bg-gray-10 text-primary"
                    )}
                  >
                    {plan.label}
                  </h3>
                  <div className="divide-border divide-y">
                    {comparisonData.map((cat) => (
                      <div key={cat.category} className="px-3 py-3">
                        <p className="text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase">
                          {cat.category}
                        </p>
                        <ul className="space-y-2">
                          {cat.rows.map((row) => {
                            const value =
                              plan.key === "high"
                                ? (row.high ?? row.professional)
                                : row[plan.key];
                            return (
                              <li
                                key={row.feature}
                                className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 text-sm"
                              >
                                <span className="text-foreground min-w-0 text-pretty">
                                  {row.feature}
                                </span>
                                <span className="flex justify-end">
                                  <CellContent value={value} align="start" />
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div
              data-pricing-comparison-table
              className="border-border hidden max-w-full min-w-0 overflow-x-auto rounded-none border min-[672px]:block"
            >
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-10 border-border border-b">
                    <th className="px-4 py-3 text-left font-semibold">
                      {t("comparison.headerFeature")}
                    </th>
                    <th className="px-4 py-3 text-center font-semibold">
                      {t("comparison.headerStarter")}
                    </th>
                    <th className="border-primary bg-gray-10 px-4 py-3 text-center font-semibold">
                      {t("comparison.headerProfessional")}
                    </th>
                    <th className="px-4 py-3 text-center font-semibold">
                      {t("comparison.headerHigh")}
                    </th>
                    <th className="px-4 py-3 text-center font-semibold">
                      {t("comparison.headerEnterprise")}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {comparisonData.map((cat) => (
                    <Fragment key={cat.category}>
                      <tr>
                        <td
                          colSpan={5}
                          className="bg-gray-10 px-4 py-2 text-xs font-semibold tracking-wide uppercase"
                        >
                          {cat.category}
                        </td>
                      </tr>
                      {cat.rows.map((row) => (
                        <tr
                          key={row.feature}
                          className="border-border border-b last:border-0"
                        >
                          <td className="px-4 py-2.5">{row.feature}</td>
                          <td className="px-4 py-2.5 text-center">
                            <CellContent value={row.starter} />
                          </td>
                          <td className="border-primary bg-gray-10 px-4 py-2.5 text-center">
                            <CellContent value={row.professional} />
                          </td>
                          <td className="px-4 py-2.5 text-center">
                            <CellContent value={row.high ?? row.professional} />
                          </td>
                          <td className="px-4 py-2.5 text-center">
                            <CellContent value={row.enterprise} />
                          </td>
                        </tr>
                      ))}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </AnimateIn>
        </Container>
      </Section>

      {/* ── FAQ Accordion ── */}
      <Section className="py-10 md:py-16">
        <Container className="max-w-3xl">
          <AnimateIn>
            <h2 className="text-h2 text-foreground mb-8 text-center">
              {t("faq.heading")}
            </h2>
          </AnimateIn>
          <div className="space-y-2">
            {faqs.map((faq, i) => (
              <AnimateIn key={i} delay={0.05 * i}>
                <div className="border-border rounded-none border">
                  <button
                    onClick={() => toggleFaq(i)}
                    onKeyDown={(e) => handleFaqKeyDown(e, i)}
                    aria-expanded={openFaq === i}
                    className="hover:bg-gray-10 flex w-full items-center justify-between px-5 py-4 text-left text-sm font-normal transition-colors"
                  >
                    {faq.question}
                    <ChevronDown
                      className={cn(
                        "size-4 shrink-0 transition-transform duration-200",
                        openFaq === i && "rotate-180"
                      )}
                    />
                  </button>
                  <div
                    className={cn(
                      "grid transition-all duration-200",
                      openFaq === i
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    )}
                  >
                    <div className="overflow-hidden">
                      <p className="text-muted-foreground px-5 pb-4 text-sm leading-relaxed">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              </AnimateIn>
            ))}
          </div>
        </Container>
      </Section>

      {/* ── Final CTA ── */}
      <Section className="bg-gray-10 border-border border-t py-10 md:py-16">
        <Container className="text-center">
          <AnimateIn>
            <h2 className="text-h2 text-foreground">{t("cta.heading")}</h2>
          </AnimateIn>
          <AnimateIn delay={0.1}>
            <p className="text-body mx-auto mt-3 max-w-xl text-pretty md:mt-4">
              {t("cta.description")}
            </p>
          </AnimateIn>
          <AnimateIn delay={0.2}>
            {/* LNAW-164 — Start Trial + Book a Demo; enterprise Contact Sales stays on tiers. */}
            <div className="mt-6 flex w-full flex-col items-stretch justify-center gap-3 min-[480px]:flex-row min-[480px]:flex-wrap min-[480px]:items-center md:mt-8">
              <LinkButton
                size="lg"
                className="w-full min-[480px]:w-auto"
                href={registerUrl({ billing })}
                onClick={() =>
                  trackEvent(ANALYTICS_EVENTS.pricingCta, {
                    placement: "final",
                    href: "register",
                  })
                }
              >
                {t("cta.buttonTrial")}
              </LinkButton>
              <DemoModalTrigger
                className="w-full min-[480px]:w-auto"
                onClick={() =>
                  trackEvent(ANALYTICS_EVENTS.pricingCta, {
                    placement: "final",
                    href: "book-demo",
                  })
                }
              >
                {t("cta.buttonDemo")}
              </DemoModalTrigger>
            </div>
          </AnimateIn>
          <AnimateIn delay={0.3}>
            <div className="text-muted-foreground mt-6 flex flex-wrap items-center justify-center gap-4 text-sm">
              {ctaTrustSignals.map((s) => (
                <span key={s} className="inline-flex items-center gap-1.5">
                  <Check className="text-status-high size-3.5" />
                  {s}
                </span>
              ))}
            </div>
          </AnimateIn>
        </Container>
      </Section>
    </>
  );
}
