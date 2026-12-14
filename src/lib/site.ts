/** Canonical public origin of the marketing site. Override with NEXT_PUBLIC_SITE_URL. */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://lnaflow.com";

/** Real social profiles. Deliberately EMPTY until the accounts exist: the UI hides
 *  the icons rather than linking to a bare platform domain (or to "#"), which read
 *  as an unfinished site. Add entries here to switch them on. */
export const SOCIAL_LINKS: ReadonlyArray<{
  key: "linkedin" | "twitter";
  href: string;
}> = [];

/**
 * Search indexing is off unless the server environment sets `SITE_INDEXABLE=true`.
 * Unset, empty, or any other value keeps the pre-launch block: `robots.txt`
 * disallows every path, and public pages send `noindex, nofollow`.
 *
 * Merging this code does not open indexing. Turn it on in production only after
 * the app's €29 price fix and production QA, then restart the Next.js process.
 * Leave it unset on staging. It is read per request (the locale layout and
 * `robots.ts` are dynamic), so a rebuild is not required.
 *
 * Bracket access keeps the Next compiler from inlining the value at build time.
 */
export function isSiteIndexable(): boolean {
  return process.env["SITE_INDEXABLE"] === "true";
}
