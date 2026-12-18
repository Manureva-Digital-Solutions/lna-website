import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import "../globals.css";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { SkipToContent } from "@/components/layout/skip-to-content";
import { CrispChat } from "@/components/integrations/CrispChat";
import { CookieConsent } from "@/components/integrations/CookieConsent";
import { PlausibleAnalytics } from "@/components/integrations/PlausibleAnalytics";
import { ToastProvider } from "@/components/ui/toast";
import { DemoRequestModal } from "@/components/forms/DemoRequestModal";
import { routing } from "@/i18n/routing";
import { SITE_URL, isSiteIndexable } from "@/lib/site";
import { localeOgImagePath } from "@/lib/og";
import { pageAlternates, pageOpenGraph } from "@/lib/seo";
import { ibmPlexMono, ibmPlexSans } from "@/lib/fonts";
import { JsonLd } from "@/components/seo/json-ld";
import { siteGraph } from "@/lib/structured-data";

// Metadata (including the robots meta) is rendered per request so
// SITE_INDEXABLE can be flipped by restarting the process, without a rebuild.
export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "seo" });
  const tHero = await getTranslations({ locale, namespace: "home.hero" });
  const ogImage = {
    url: localeOgImagePath(locale),
    width: 1200,
    height: 630,
    alt: `${tHero("heading")} ${tHero("headingHighlight")}`,
  };

  return {
    title: t("title"),
    description: t("description"),
    // LNAW-144 — Repère kit favicon + apple-touch / PWA icons (incl. maskable).
    // ?v= busts Chrome's sticky favicon cache for localhost / prior 404s.
    // LNAW-167 — do NOT set metadata.manifest here: Next only emits
    // crossOrigin="use-credentials" when VERCEL_ENV=preview. Staging is nginx
    // basic auth, so the credentialed <link> is rendered in <head> below.
    icons: {
      icon: [
        { url: "/favicon.ico?v=lnaw-144b", sizes: "any" },
        { url: "/favicon.svg?v=lnaw-144b", type: "image/svg+xml" },
        { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
        { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
      ],
      apple: [
        { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
        {
          url: "/apple-touch-icon-180x180.png",
          sizes: "180x180",
          type: "image/png",
        },
      ],
    },
    openGraph: {
      ...pageOpenGraph(locale),
      title: t("ogTitle"),
      description: t("ogDescription"),
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      images: [ogImage],
    },
    metadataBase: new URL(SITE_URL),
    // Absent when the site is indexable, so public pages do not send noindex.
    // The 404 page and the design-system route set their own robots meta.
    ...(isSiteIndexable()
      ? {}
      : { robots: { index: false as const, follow: false as const } }),
    alternates: pageAlternates(locale),
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  return (
    /* Font CSS variables must live on <html>: @layer base applies font-sans there. */
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${ibmPlexSans.variable} ${ibmPlexMono.variable}`}
    >
      <head>
        {/*
          LNAW-167 — manifest fetches omit credentials by default (App Manifest
          spec). Staging basic auth needs use-credentials so Chrome sends the
          Authorization header; without it, /site.webmanifest 401s and retries.
          Same-origin production is unchanged (no auth required).
        */}
        <link
          rel="manifest"
          href="/site.webmanifest"
          crossOrigin="use-credentials"
        />
      </head>
      <body>
        <JsonLd data={siteGraph(locale)} />
        <NextIntlClientProvider>
          <SkipToContent />
          <Header />
          <main
            id="main"
            tabIndex={-1}
            className="min-h-screen pt-12 outline-none"
          >
            {children}
          </main>
          <Footer />
          <CrispChat />
          <PlausibleAnalytics />
          <CookieConsent />
          <ToastProvider />
          <DemoRequestModal />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
