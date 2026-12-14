import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { SkipToContent } from "@/components/layout/skip-to-content";
import { routing } from "@/i18n/routing";
import { ibmPlexMono, ibmPlexSans } from "@/lib/fonts";
import LocaleNotFound from "./[locale]/not-found";
import "./globals.css";

/**
 * LNAW-145 — root fallback when `[locale]/layout` never mounts (e.g. invalid
 * locale segment). Reuses the existing localized 404 + site chrome; default FR.
 */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function RootNotFound() {
  const locale = routing.defaultLocale;
  setRequestLocale(locale);
  const messages = await getMessages({ locale });

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${ibmPlexSans.variable} ${ibmPlexMono.variable}`}
    >
      <body>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <SkipToContent />
          <Header />
          <main
            id="main"
            tabIndex={-1}
            className="min-h-screen pt-12 outline-none"
          >
            <LocaleNotFound />
          </main>
          <Footer />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
