/**
 * Illustrative export-history rows for the homepage security band (LNAW-128).
 * Fictional users and files only — not real clients, accounts, or e-mails.
 * Filenames stay aligned with the shared ADP demo set where possible.
 */

/** Fixed zone so SSR and every browser paint the same “When” labels (LNAW-119). */
export const DEMO_EXPORT_HISTORY_TIME_ZONE = "UTC";

/** Locale-aware label for a demo export instant — always in UTC. */
export function formatDemoExportWhen(iso: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: DEMO_EXPORT_HISTORY_TIME_ZONE,
  }).format(new Date(iso));
}

export const DEMO_EXPORT_HISTORY = [
  {
    userKey: "userCamille",
    file: "comparatif-adp.xlsx",
    /** UTC instant; display via formatDemoExportWhen (fixed timeZone). */
    at: "2026-03-18T09:14:00.000Z",
  },
  {
    userKey: "userNoah",
    file: "suivi-sante-2026.xlsx",
    at: "2026-03-17T16:42:00.000Z",
  },
  {
    userKey: "userLea",
    file: "charges-copro.xlsx",
    at: "2026-03-17T11:05:00.000Z",
  },
  {
    userKey: "userInes",
    file: "comparatif-adp.xlsx",
    at: "2026-03-16T14:28:00.000Z",
  },
] as const;

export type DemoExportHistoryRow = (typeof DEMO_EXPORT_HISTORY)[number];
