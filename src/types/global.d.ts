export {};

declare global {
  interface Window {
    /** @deprecated LNAW-12 — removed in favor of Plausible; kept optional for safety. */
    gtag?: (...args: unknown[]) => void;
    plausible?: (
      event: string,
      options?: { props?: Record<string, string | number | boolean> }
    ) => void;
    $crisp?: unknown[];
    CRISP_WEBSITE_ID?: string;
  }
}
