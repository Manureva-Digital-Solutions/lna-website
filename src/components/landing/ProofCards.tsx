import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import {
  FR_PROOF_CARDS,
  hasFrProofMedia,
  type FrProofCardId,
} from "@/components/media/fr-proof-media";
import { cn } from "@/lib/utils";

const CARDS = Object.keys(FR_PROOF_CARDS) as FrProofCardId[];

/** LNAW-189 — FR-only proof cards: own Excel template and source excerpt. */
export function ProofCards({ className }: { className?: string }) {
  const locale = useLocale();
  const t = useTranslations("home.howItWorks.proofs");
  if (!hasFrProofMedia(locale)) return null;

  return (
    <div
      data-proof-cards
      className={cn(
        "border-gray-20 bg-gray-20 grid max-w-full min-w-0 grid-cols-1 gap-px border min-[672px]:grid-cols-2",
        className
      )}
    >
      {CARDS.map((card) => (
        <article
          key={card}
          data-proof-card={card}
          className="bg-gray-10 flex min-w-0 flex-col gap-5 p-4 min-[1056px]:p-8"
        >
          <Image
            src={FR_PROOF_CARDS[card]}
            alt={t(`${card}.alt`)}
            width={1200}
            height={1200}
            sizes="(min-width: 1584px) 700px, (min-width: 672px) 50vw, 100vw"
            className="border-gray-20 aspect-square h-auto w-full max-w-full rounded-none border shadow-none"
          />
          <div className="min-w-0">
            <h3 className="text-tile text-foreground mb-2">
              {t(`${card}.title`)}
            </h3>
            <p className="text-body text-muted-foreground max-w-[560px]">
              {t(`${card}.description`)}
            </p>
          </div>
        </article>
      ))}
    </div>
  );
}
