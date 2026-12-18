import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { GuideDocument } from "@/components/guides/GuideDocument";
import { getFrGuide } from "@/lib/guides";
import { pageCanonicalOnly, pageShareMeta } from "@/lib/seo";

const GUIDE_PATH = "/comparatif-assurance-emprunteur-excel";
const GUIDE_SLUG = "comparatif-assurance-emprunteur-excel" as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (locale !== "fr") return {};

  const page = getFrGuide(GUIDE_SLUG);
  if (!page) return {};

  const share = pageShareMeta("fr", GUIDE_PATH, {
    title: page.metaTitle,
    description: page.metaDescription,
  });

  return {
    title: page.metaTitle,
    description: page.metaDescription,
    alternates: pageCanonicalOnly("fr", GUIDE_PATH),
    ...share,
  };
}

export default async function ComparatifAssuranceEmprunteurExcelPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  if (locale !== "fr") notFound();

  const page = getFrGuide(GUIDE_SLUG);
  if (!page) notFound();

  const t = await getTranslations({ locale, namespace: "guides" });

  return <GuideDocument page={page} onThisPage={t("onThisPage")} />;
}
