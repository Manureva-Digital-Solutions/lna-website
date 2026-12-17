/**
 * Locale-prefixed paths that exist in French only (no EN page, no hreflang).
 * Pathname from next-intl navigation is locale-stripped (e.g. `/comparatif-…`).
 */
export const FR_ONLY_PATHS = [
  "/comparatif-assurance-emprunteur-excel",
] as const;

export type FrOnlyPath = (typeof FR_ONLY_PATHS)[number];

export function isFrOnlyPath(pathname: string): boolean {
  const normalized = pathname.replace(/\/$/, "") || "/";
  return (FR_ONLY_PATHS as readonly string[]).includes(normalized);
}

/** Full request pathname including locale prefix, e.g. `/fr/comparatif-…`. */
export function isFrOnlyRequestPath(pathname: string): boolean {
  const normalized = pathname.replace(/\/$/, "") || "/";
  return (FR_ONLY_PATHS as readonly string[]).some(
    (path) => normalized === `/fr${path}` || normalized === `/en${path}`
  );
}
