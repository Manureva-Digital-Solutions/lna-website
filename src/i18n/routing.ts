import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["fr", "en"],
  defaultLocale: "fr",
  // Unprefixed URLs always resolve to French. With detection on, `/` and
  // `/pricing` follow Accept-Language or the NEXT_LOCALE cookie, so a crawler
  // can be sent to `/en` on a temporary redirect. The language switcher still
  // navigates by URL (`/fr` ↔ `/en`).
  localeDetection: false,
});
