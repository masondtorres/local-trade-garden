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
  };
}
export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale) || locale === "en") notFound();
  return <HomePageContent locale={locale} />;
}
