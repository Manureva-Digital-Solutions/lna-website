/**
 * LNAW-189 — approved French use-case loops and proof cards (1:1).
 * French copy is burned into these assets, so they render on `fr` only.
 */
const BASE = "/media/fr-use-cases";

export const FR_USE_CASE_LOOPS = {
  syndic: {
    mp4Src: `${BASE}/lna-video-syndic-fr.mp4`,
    posterSrc: `${BASE}/lna-card-syndic-fr.png`,
  },
  invoices: {
    mp4Src: `${BASE}/lna-video-factures-fr.mp4`,
    posterSrc: `${BASE}/lna-video-factures-fr-poster.png`,
  },
} as const;

export type FrUseCaseLoopId = keyof typeof FR_USE_CASE_LOOPS;

export const FR_PROOF_CARDS = {
  template: `${BASE}/lna-card-modele-excel-fr.png`,
  source: `${BASE}/lna-card-extrait-source-fr.png`,
} as const;

export type FrProofCardId = keyof typeof FR_PROOF_CARDS;

export function hasFrProofMedia(locale: string): boolean {
  return locale === "fr";
}
