import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { AnimateIn } from "@/components/ui/animate-in";
import { DemoRequestForm } from "@/components/forms/DemoRequestForm";
import { Mail, Clock, Linkedin, Twitter, MapPin } from "lucide-react";
import { pageAlternates, pageShareMeta } from "@/lib/seo";
import { SOCIAL_LINKS } from "@/lib/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "seo.contact" });
  const title = t("title");
  const description = t("description");
  return {
    title,
    description,
    alternates: pageAlternates(locale, "/contact"),
    ...pageShareMeta(locale, "/contact", { title, description }),
  };
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "contact" });

  return (
    <>
      {/* Hero */}
      <Section className="overflow-hidden pt-10 pb-12 md:pt-16 md:pb-12">
        <Container className="text-center">
          <AnimateIn>
            <h1 className="text-hero text-foreground text-balance">
              {t("hero.heading")}
            </h1>
          </AnimateIn>
          <AnimateIn delay={0.1}>
            <p className="text-lead mx-auto mt-4 max-w-2xl text-pretty">
              {t("hero.description")}
            </p>
          </AnimateIn>
        </Container>
      </Section>

      {/* Form + Sidebar */}
      <Section className="pt-6 pb-10 md:pt-12 md:pb-16">
        <Container>
          <div className="grid gap-8 lg:grid-cols-[1fr_380px] lg:gap-12">
            {/* Demo Request Form */}
            <AnimateIn>
              <DemoRequestForm />
            </AnimateIn>

            {/* Sidebar */}
            <AnimateIn delay={0.2}>
              <div className="space-y-8">
                <h2 className="text-tile text-foreground">
                  {t("sidebar.heading")}
                </h2>

                <div className="space-y-6">
                  <div className="flex gap-3">
                    <Mail className="text-primary mt-0.5 size-5 shrink-0" />
                    <div>
                      <p className="text-sm font-medium">
                        {t("sidebar.emailLabel")}
                      </p>
                      <a
                        href={`mailto:${t("sidebar.emailAddress")}`}
                        className="text-primary text-sm hover:underline"
                      >
                        {t("sidebar.emailAddress")}
                      </a>
                      <p className="text-muted-foreground mt-1 text-xs">
                        {t("sidebar.emailNote")}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Clock className="text-primary mt-0.5 size-5 shrink-0" />
                    <div>
                      <p className="text-sm font-medium">
                        {t("sidebar.responseLabel")}
                      </p>
                      <p className="text-muted-foreground text-sm">
                        {t("sidebar.responseText")}
                      </p>
                    </div>
                  </div>

                  {SOCIAL_LINKS.length > 0 && (
                    <div className="border-border border-t pt-6">
                      <p className="mb-3 text-sm font-medium">
                        {t("sidebar.socialLabel")}
                      </p>
                      <div className="flex gap-4">
                        {SOCIAL_LINKS.map((s) => (
                          <a
                            key={s.key}
                            href={s.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-muted-foreground hover:text-foreground transition-colors"
                            aria-label={
                              s.key === "linkedin"
                                ? t("sidebar.linkedin")
                                : t("sidebar.twitter")
                            }
                          >
                            {s.key === "linkedin" ? (
                              <Linkedin className="size-5" />
                            ) : (
                              <Twitter className="size-5" />
                            )}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="border-border border-t pt-6">
                    <p className="mb-3 text-sm font-medium">
                      {t("sidebar.officesLabel")}
                    </p>
                    <div className="space-y-4">
                      <div className="flex gap-3">
                        <MapPin className="text-primary mt-0.5 size-5 shrink-0" />
                        <div>
                          <p className="text-sm font-medium">
                            {t("sidebar.paris")}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <MapPin className="text-primary mt-0.5 size-5 shrink-0" />
                        <div>
                          <p className="text-sm font-medium">
                            {t("sidebar.pondicherry")}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </AnimateIn>
          </div>
        </Container>
      </Section>
    </>
  );
}
