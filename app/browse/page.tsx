import type { Metadata } from "next";
import { EmptyListings, ListingCard } from "@/components/ListingCard";
import { SearchPanel } from "@/components/SearchPanel";
import { SiteShell } from "@/components/SiteShell";
import { lookupPoint } from "@/lib/geo";
import { listingMatchesQuery } from "@/lib/listings";
import { loadStore } from "@/lib/store";
import { languageFrom, copy, browseHref, browseAlternates } from "@/lib/locales";
type BrowseProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: BrowseProps): Promise<Metadata> {
  const params = await searchParams;
  const locale = languageFrom(params.lang);
  const hasFilters = ["q", "location", "category", "offerType", "postal", "radius"].some(
    key => String(params[key] ?? "").trim().length > 0
  );
  return {
    title: `${copy[locale].browseTitle} | Local Trade Garden`,
    description: copy[locale].intro,
    alternates: { canonical: browseHref(locale), languages: browseAlternates },
    ...(hasFilters ? { robots: { index: false, follow: true } } : {}),
  };
}
export default async function BrowsePage({ searchParams }: BrowseProps) {
  const sp = await searchParams;
  const locale = languageFrom(sp.lang);
  const t = copy[locale];
  const search = Object.fromEntries(Object.entries(sp).flatMap(([key,value]) =>
    key !== "lang" && typeof value === "string" && value ? [[key, value]] : []));
  const q = String(sp.q ?? ""); const location = String(sp.location ?? ""); const category = String(sp.category ?? ""); const offerType = String(sp.offerType ?? ""); const radius = String(sp.radius ?? "");
  const store = await loadStore();
  const listings = store.listings.filter((listing) => listingMatchesQuery(listing, { q, category, offerType, location: location === "near me" ? "" : location, radius: Number(radius) || 0, origin: lookupPoint(String(sp.postal ?? ""), location === "near me" ? "" : location) })).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return (<SiteShell locale={locale} search={search}><section className="mx-auto max-w-6xl px-4 py-8 sm:px-6"><h1 className="font-display text-3xl font-bold">{t.browseTitle}</h1><div className="mt-5"><SearchPanel key={JSON.stringify([locale, q, location, category, offerType, radius, sp.postal])} locale={locale} initialQ={q} initialLocation={location} initialCategory={category} initialOffer={offerType} initialRadius={radius} initialPostal={String(sp.postal ?? "")} /></div><p className="mt-5 text-sm text-muted">{t.results}: {listings.length}</p><div className="mt-4">{listings.length ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{listings.map((listing) => <ListingCard key={listing.id} listing={listing} locale={locale} />)}</div> : <EmptyListings locale={locale} />}</div></section></SiteShell>);
}
