import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { AnimateIn } from "@/components/ui/animate-in";
import {
  UseCaseBeforeAfter,
  type UseCaseKey,
} from "@/components/landing/visuals/UseCaseBeforeAfter";
import { UseCaseLoopVisual } from "@/components/landing/visuals/UseCaseLoopVisual";
import {
  hasFrProofMedia,
  type FrUseCaseLoopId,
} from "@/components/media/fr-proof-media";
import { cn } from "@/lib/utils";

/**
 * LNAW-98 — frozen v4 (lna-v4-fr.html `.cases` / `.case`):
 * Gray 10 tiles · 1 px Gray 20 gaps · Plex Mono 01/02/03 · 20 px titles ·
 * Gray 70 body · no arrows · 3 cols ≥1056 · stack below.
 * LNAW-127 — mini document → filled-rows visual per card (≤520px at 1440).
 * LNAW-189 — FR adds supplier invoices and swaps in square video loops,
 * laid out as a 2×2 grid so the loops stay readable.
 */
const CASES = [
  "adp",
  "health",
  "condo",
] as const satisfies readonly UseCaseKey[];

const FR_CASES = [...CASES, "invoices"] as const;

const FR_LOOPS: Partial<Record<(typeof FR_CASES)[number], FrUseCaseLoopId>> = {
  condo: "syndic",
  invoices: "invoices",
};

export function UseCases() {
  const t = useTranslations("home.useCases");
  const locale = useLocale();
  const withLoops = hasFrProofMedia(locale);
  const cases: readonly (typeof FR_CASES)[number][] = withLoops
    ? FR_CASES
    : CASES;
  return (
    <Section className="pt-0! pb-0! md:pt-0! md:pb-0!">
      <Container>
        <AnimateIn>
          <h2 className="text-h2 text-foreground mb-6 md:mb-12">
            {t("heading")}
          </h2>
        </AnimateIn>
        <AnimateIn>
          <div
            data-use-cases
            className={cn(
              "border-gray-20 bg-gray-20 grid grid-cols-1 items-stretch gap-px border",
              withLoops ? "min-[672px]:grid-cols-2" : "min-[1056px]:grid-cols-3"
            )}
          >
            {cases.map((useCase, i) => {
              const loop = withLoops ? FR_LOOPS[useCase] : undefined;
              return (
                <article
                  key={useCase}
                  className={cn(
                    "bg-gray-10 flex h-full min-h-0 flex-col px-4 pt-6 pb-8 max-[672px]:min-h-0 min-[1056px]:px-8 min-[1056px]:pb-10",
                    withLoops ? "min-w-0" : "min-[1056px]:max-h-[520px]"
                  )}
                >
                  <span className="text-muted-foreground mb-3 block font-mono text-sm min-[1056px]:mb-6">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="text-tile text-foreground mb-2">
                    {t(`${useCase}.title`)}
                  </h3>
                  <p className="text-body text-muted-foreground min-h-[3.5rem]">
                    {t(`${useCase}.description`)}
                  </p>
                  {/* LNAW-170 — FR homepage ADP tile links to the Excel guide. */}
                  {locale === "fr" && useCase === "adp" ? (
                    <p className="mt-3">
                      <Link
                        href="/comparatif-assurance-emprunteur-excel"
                        className="text-primary focus-visible:outline-primary text-sm font-normal hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                      >
                        {t("adp.guideLink")}
                      </Link>
                    </p>
                  ) : null}
                  <div className="mt-auto pt-1">
                    {loop ? (
                      <UseCaseLoopVisual
                        loop={loop}
                        alt={t(`${useCase}.videoAlt`)}
                        className="mt-5"
                      />
                    ) : useCase !== "invoices" ? (
                      <UseCaseBeforeAfter useCase={useCase} />
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        </AnimateIn>
      </Container>
    </Section>
  );
}
