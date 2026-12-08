import { useTranslations } from "next-intl";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { AnimateIn } from "@/components/ui/animate-in";
import { StepsLoopVisual } from "@/components/landing/visuals/StepsLoopVisual";

const STEPS = ["template", "documents", "download"] as const;

/**
 * LNAW-96 — frozen v4 shell: H2 + three steps.
 * LNAW-124 — step 3 is download (no review/confidence wording).
 * LNAW-159 — P1 loop video (HeroLoopVisual pattern); step copy stays HTML for SEO.
 */
export function HowItWorks() {
  const t = useTranslations("home.howItWorks");
  const tHero = useTranslations("home.hero");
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
            <ol className="grid grid-cols-1 items-stretch gap-8 min-[1056px]:grid-cols-3 min-[1056px]:gap-12">
              {STEPS.map((step, i) => {
                const isDownload = step === "download";
                return (
                  <li
                    key={step}
                    data-step={step}
                    className={
                      isDownload
                        ? "border-primary flex h-full flex-col border-t-2 pt-4"
                        : "border-gray-20 flex h-full flex-col border-t pt-4"
                    }
                  >
                    <span
                      className={
                        isDownload
                          ? "text-primary font-mono text-xs"
                          : "text-muted-foreground font-mono text-xs"
                      }
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h3 className="text-tile text-foreground mt-2">
                      {t(`${step}.label`)}
                    </h3>
                    <p className="text-body text-muted-foreground mt-2 max-w-[46ch] text-pretty">
                      {t(`${step}.description`)}
                    </p>
                  </li>
                );
              })}
            </ol>
            <StepsLoopVisual />
            <p className="text-muted-foreground w-full min-w-0 text-[11px] leading-4 text-pretty break-words">
              {tHero("visual.provenance")}
            </p>
          </div>
        </AnimateIn>
      </Container>
    </Section>
  );
}
