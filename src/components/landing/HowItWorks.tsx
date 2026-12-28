import { useLocale, useTranslations } from "next-intl";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { AnimateIn } from "@/components/ui/animate-in";
import { StepsLoopVisual } from "@/components/landing/visuals/StepsLoopVisual";
import { ProofCards } from "@/components/landing/ProofCards";
import { hasFrProofMedia } from "@/components/media/fr-proof-media";

const STEPS = ["template", "documents", "download"] as const;

/**
 * LNAW-96 — frozen v4 shell: H2 + three steps.
 * LNAW-124 — step 3 is download (no review/confidence wording).
 * LNAW-159 — P1 loop video (HeroLoopVisual pattern).
 * Revised steps loops (2026-12-14) burn 01–03 titles + descriptions in-video —
 * keep step copy sr-only for SEO/AT (video is aria-hidden), not on-screen.
 */
export function HowItWorks() {
  const t = useTranslations("home.howItWorks");
  const locale = useLocale();
  return (
    <Section id="steps" className="pt-4 pb-4 md:pt-4 md:pb-4">
      <Container className="flex flex-col gap-9">
        <AnimateIn>
          <h2 className="text-h2 text-foreground min-[1056px]:whitespace-nowrap">
            {t("heading")}
          </h2>
        </AnimateIn>
        <AnimateIn delay={0.05}>
          <div className="flex flex-col gap-6">
            <ol className="sr-only">
              {STEPS.map((step, i) => (
                <li key={step} data-step={step}>
                  <h3 className="text-tile">
                    {String(i + 1).padStart(2, "0")} {t(`${step}.label`)}
                  </h3>
                  <p>{t(`${step}.description`)}</p>
                </li>
              ))}
            </ol>
            <StepsLoopVisual />
          </div>
        </AnimateIn>
        {/* LNAW-189 — FR proof cards. */}
        {hasFrProofMedia(locale) ? (
          <AnimateIn>
            <ProofCards />
          </AnimateIn>
        ) : null}
      </Container>
    </Section>
  );
}
