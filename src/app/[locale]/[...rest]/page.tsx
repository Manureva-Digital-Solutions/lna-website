import { notFound } from "next/navigation";

/**
 * LNAW-145 — unknown paths under /fr/… and /en/… must hit the localized
 * `[locale]/not-found.tsx` (site chrome + error.notFound copy), not the
 * default Next.js English 404.
 */
export default function CatchAllPage() {
  notFound();
}
