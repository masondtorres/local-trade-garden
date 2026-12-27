import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HomePageContent } from "../HomePageContent";
import { alternates, copy, homeHref, isLocale } from "@/lib/locales";

type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale) || locale === "en") notFound();
  return {
    title: `Local Trade Garden | ${copy[locale].title}`,
    description: copy[locale].intro,
    alternates: { canonical: homeHref(locale), languages: alternates },
    openGraph: { title: `Local Trade Garden | ${copy[locale].title}`, description: copy[locale].intro, locale: { es: "es_ES", de: "de_DE", "pt-br": "pt_BR", fr: "fr_FR" }[locale], url: homeHref(locale), siteName: "Local Trade Garden", type: "website" },
  };
}
export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale) || locale === "en") notFound();
  return <HomePageContent locale={locale} />;
}
