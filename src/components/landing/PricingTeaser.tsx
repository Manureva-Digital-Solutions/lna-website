import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { LinkButton } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { AnimateIn } from "@/components/ui/animate-in";

/**
 * LNAW-165 — homepage pricing teaser (innovation idea 3).
 * Primary band so it reads as its own section between trust and final CTA.
 * Links to /pricing; copy must not claim a credit card is required.
 */
export function PricingTeaser() {
  const t = useTranslations("home.pricingTeaser");

  return (
    <Section
      data-pricing-teaser
      className="bg-primary text-primary-foreground pt-10! pb-10! md:pt-14! md:pb-14!"
    >
      <Container>
        <AnimateIn>
          <div className="flex w-full flex-col items-stretch gap-6 min-[672px]:flex-row min-[672px]:items-center min-[672px]:justify-between min-[672px]:gap-10">
            <p className="text-tile min-[672px]:text-h3 max-w-[40rem] text-pretty text-white">
              {t("line")}
            </p>
            <LinkButton
              href="/pricing"
              size="lg"
              variant="outline"
              data-icon="inline-end"
              className="text-primary hover:bg-gray-10 relative h-12 w-full min-w-[12rem] justify-start gap-0 border-white bg-white py-[13px] pr-16 pl-4 text-base leading-[22px] min-[672px]:w-auto"
            >
              {t("cta")}
              <ArrowRight
                className="absolute top-1/2 right-4 size-4 -translate-y-1/2"
                aria-hidden="true"
              />
            </LinkButton>
          </div>
        </AnimateIn>
      </Container>
    </Section>
  );
}
