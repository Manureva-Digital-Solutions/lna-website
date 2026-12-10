import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { LinkButton } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { AnimateIn } from "@/components/ui/animate-in";
import { DemoModalTrigger } from "@/components/forms/DemoModalTrigger";
import { appUrls } from "@/lib/app-urls";

/**
 * LNAW-92 — frozen v4 final band.
 * LNAW-151 — padding-block 3rem/4rem; CTA aligned with first line of body.
 * LNAW-164 — dual path: Start Trial + Book a Demo (same as hero).
 */
export function FinalCta() {
  const t = useTranslations("home.finalCta");
  const tCommon = useTranslations("common");
  return (
    <Section data-final-cta className="bg-background pt-12! pb-16!">
      <Container>
        <AnimateIn>
          <h2 className="text-h2 text-foreground mb-4">{t("heading")}</h2>
        </AnimateIn>
        <div className="grid grid-cols-1 items-start gap-8 min-[1056px]:grid-cols-[repeat(16,minmax(0,1fr))] min-[1056px]:gap-x-8">
          <AnimateIn className="min-[1056px]:col-span-8">
            <p className="text-body text-muted-foreground mb-0 max-w-[560px] text-pretty">
              {t("reassurance")}
            </p>
          </AnimateIn>
          <AnimateIn
            delay={0.05}
            className="flex w-full flex-col gap-2 min-[672px]:flex-row min-[672px]:flex-wrap min-[1056px]:col-span-6 min-[1056px]:col-start-11"
          >
            <LinkButton
              size="lg"
              href={appUrls.register}
              data-icon="inline-end"
              className="relative h-12 w-full min-w-[220px] justify-start gap-0 py-[13px] pr-16 pl-4 text-base leading-[22px] min-[672px]:w-auto"
            >
              {tCommon("startTrial")}
              <ArrowRight
                className="absolute top-1/2 right-4 size-4 -translate-y-1/2"
                aria-hidden="true"
              />
            </LinkButton>
            <DemoModalTrigger className="h-12 w-full min-w-[220px] px-6 text-base min-[672px]:w-auto">
              {tCommon("bookDemo")}
            </DemoModalTrigger>
          </AnimateIn>
        </div>
      </Container>
    </Section>
  );
}
