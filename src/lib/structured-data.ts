import { SITE_URL } from "@/lib/site";
import { localeOgImagePath } from "@/lib/og";
import { PRICES_EUR, eurAmount } from "@/lib/pricing";

const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;

/** Registered office, as stated on the terms and privacy pages. */
const ORGANIZATION_ADDRESS = {
  "@type": "PostalAddress",
  streetAddress: "21 rue du Docteur Fournier",
  addressLocality: "Tours",
  postalCode: "37000",
  addressCountry: "FR",
} as const;

const LOGO = {
  "@type": "ImageObject",
  url: `${SITE_URL}/brand/logo-email.png`,
  width: 480,
  height: 116,
} as const;

const COPY = {
  fr: {
    organizationDescription:
      "Lemon Tree SAS édite LNA, une plateforme de traitement documentaire propulsée par l'IA.",
    websiteDescription:
      "LNA est la plateforme de traitement documentaire de Lemon Tree SAS. Vos PDF remplissent votre tableau Excel.",
    home: "Accueil",
    blog: "Blog",
  },
  en: {
    organizationDescription:
      "Lemon Tree SAS publishes LNA, an AI-powered document processing platform.",
    websiteDescription:
      "LNA is the document processing platform from Lemon Tree SAS. Your PDFs fill in your Excel sheet.",
    home: "Home",
    blog: "Blog",
  },
} as const;

function localeCopy(locale: string) {
  return locale === "en" ? COPY.en : COPY.fr;
}

function pageUrl(locale: string, path = ""): string {
  return `${SITE_URL}/${locale}${path}`;
}

/**
 * Organization + WebSite, rendered on every page. Facts match the legal pages:
 * Lemon Tree SAS, 21 rue du Docteur Fournier, 37000 Tours, RCS Tours
 * SIREN 904 401 882, SIRET 904 401 882 00017, hello@lnaflow.com.
 */
export function siteGraph(locale: string) {
  const copy = localeCopy(locale);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORGANIZATION_ID,
        name: "Lemon Tree SAS",
        legalName: "Lemon Tree SAS",
        url: SITE_URL,
        logo: LOGO,
        image: LOGO,
        email: "hello@lnaflow.com",
        description: copy.organizationDescription,
        address: ORGANIZATION_ADDRESS,
        identifier: [
          {
            "@type": "PropertyValue",
            propertyID: "SIREN",
            value: "904401882",
          },
          {
            "@type": "PropertyValue",
            propertyID: "SIRET",
            value: "90440188200017",
          },
        ],
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        name: "LNA",
        url: pageUrl(locale),
        inLanguage: locale === "en" ? "en" : "fr",
        description: copy.websiteDescription,
        publisher: { "@id": ORGANIZATION_ID },
      },
    ],
  };
}

type Faq = { question: string; answer: string };

function offer(
  name: string,
  amount: number,
  billingDuration: "P1M" | "P1Y",
  url: string
) {
  const price = eurAmount(amount);
  return {
    "@type": "Offer",
    name,
    price,
    priceCurrency: "EUR",
    url,
    availability: "https://schema.org/InStock",
    priceSpecification: {
      "@type": "UnitPriceSpecification",
      price,
      priceCurrency: "EUR",
      billingDuration,
      valueAddedTaxIncluded: true,
    },
  };
}

/**
 * SoftwareApplication + FAQPage for a pricing page.
 * Every published figure is VAT included (TTC), matching the live Stripe
 * prices. Each paid tier gets its monthly and annual charge (Basic
 * €29/€290, Professional €99/€990, High €229/€2,290). Enterprise is omitted:
 * it is the contact-us tier with no numeric price to publish.
 */
export function pricingGraph(
  locale: string,
  description: string,
  planNames: { basic: string; professional: string; high: string },
  faqs: Faq[]
) {
  const url = pageUrl(locale, "/pricing");
  const annualSuffix =
    locale === "fr" ? "(facturation annuelle)" : "(billed annually)";
  const annualName = (name: string) => `${name} ${annualSuffix}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: "LNA",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        url,
        inLanguage: locale === "en" ? "en" : "fr",
        description,
        offers: [
          offer(planNames.basic, PRICES_EUR.basic.monthly, "P1M", url),
          offer(
            annualName(planNames.basic),
            PRICES_EUR.basic.annualPerYear,
            "P1Y",
            url
          ),
          offer(
            planNames.professional,
            PRICES_EUR.professional.monthly,
            "P1M",
            url
          ),
          offer(
            annualName(planNames.professional),
            PRICES_EUR.professional.annualPerYear,
            "P1Y",
            url
          ),
          offer(planNames.high, PRICES_EUR.high.monthly, "P1M", url),
          offer(
            annualName(planNames.high),
            PRICES_EUR.high.annualPerYear,
            "P1Y",
            url
          ),
        ],
        provider: { "@id": ORGANIZATION_ID },
      },
      {
        "@type": "FAQPage",
        url,
        inLanguage: locale === "en" ? "en" : "fr",
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
    ],
  };
}

export function articleGraph(
  locale: string,
  post: {
    title: string;
    description: string;
    slug: string;
    datePublished: string;
    dateModified: string;
    author: string;
    image?: string;
  }
) {
  const copy = localeCopy(locale);
  const url = pageUrl(locale, `/blog/${post.slug}`);
  const images: Array<Record<string, unknown>> = [
    {
      "@type": "ImageObject",
      url: `${SITE_URL}${localeOgImagePath(locale)}`,
      width: 1200,
      height: 630,
    },
  ];
  if (post.image) {
    images.push({
      "@type": "ImageObject",
      url: post.image.startsWith("http")
        ? post.image
        : `${SITE_URL}${post.image}`,
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: copy.home,
            item: pageUrl(locale),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: copy.blog,
            item: pageUrl(locale, "/blog"),
          },
          {
            "@type": "ListItem",
            position: 3,
            name: post.title,
            item: url,
          },
        ],
      },
      {
        "@type": "Article",
        headline: post.title,
        description: post.description,
        image: images,
        datePublished: post.datePublished,
        dateModified: post.dateModified,
        inLanguage: locale === "en" ? "en" : "fr",
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        author: {
          "@type": "Organization",
          name: post.author,
          url: pageUrl(locale),
        },
        publisher: {
          "@type": "Organization",
          "@id": ORGANIZATION_ID,
          name: "Lemon Tree SAS",
          logo: LOGO,
        },
      },
    ],
  };
}
