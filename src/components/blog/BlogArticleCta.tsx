"use client";

import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { LinkButton } from "@/components/ui/button";
import { DemoModalTrigger } from "@/components/forms/DemoModalTrigger";
import { appUrls } from "@/lib/app-urls";

/**
 * LNAW-171 — end-of-article conversion block.
 * Reuses homepage CTA labels + the layout Book a Demo modal.
 */
export function BlogArticleCta() {
  const t = useTranslations("home.finalCta");

  return (
    <div
      data-blog-article-cta
      className="border-gray-20 mt-10 border-t pt-8 md:mt-12 md:pt-10"
    >
      <h2 className="text-h2 text-foreground mb-3">{t("heading")}</h2>
      <p className="text-body text-muted-foreground mb-6 max-w-[560px] text-pretty">
        {t("reassurance")}
      </p>
      <div className="flex w-full flex-col gap-2 min-[672px]:flex-row min-[672px]:flex-wrap">
        <LinkButton
          size="lg"
          href={appUrls.register}
          data-icon="inline-end"
          className="relative h-12 w-full min-w-[220px] shrink-0 justify-start gap-0 py-[13px] pr-16 pl-4 text-base leading-[22px] min-[672px]:w-auto"
        >
          {t("cta")}
          <ArrowRight
            className="absolute top-1/2 right-4 size-4 -translate-y-1/2"
            aria-hidden="true"
          />
        </LinkButton>
        <DemoModalTrigger className="h-12 w-full min-w-[220px] shrink-0 px-6 text-base min-[672px]:w-auto">
          {t("ctaDemo")}
        </DemoModalTrigger>
      </div>
    </div>
  );
}
