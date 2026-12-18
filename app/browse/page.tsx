import type { Metadata } from "next";
import Link from "next/link";
import { EmptyListings, ListingCard } from "@/components/ListingCard";
import { SearchPanel } from "@/components/SearchPanel";
import { SiteShell } from "@/components/SiteShell";
import { lookupPoint } from "@/lib/geo";
import { isPublicListing, listingMatchesQuery } from "@/lib/listings";
import { loadStore } from "@/lib/store";
export const metadata: Metadata = { title: "Browse listings | Local Trade Garden", alternates: { canonical: "/browse" } };
export default async function BrowsePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const q = String(sp.q ?? ""); const location = String(sp.location ?? ""); const category = String(sp.category ?? ""); const offerType = String(sp.offerType ?? ""); const radius = String(sp.radius ?? "");
  const store = await loadStore();
  const listings = store.listings.filter((listing) => listingMatchesQuery(listing, { q, category, offerType, location: location === "near me" ? "" : location, radius: Number(radius) || 0, origin: lookupPoint(String(sp.postal ?? ""), location === "near me" ? "" : location) })).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const hasFilters = Boolean(q || location || category || offerType || radius || sp.postal);
  const hasPublicListings = store.listings.some(isPublicListing);
  const empty = hasFilters && hasPublicListings ? (
    <div className="before-trade-panel rounded-2xl p-6 text-center" role="status">
      <p className="font-bold">No listings match these filters.</p>
      <p className="mt-2 text-sm text-muted">Try a nearby city or remove a filter to see more listings.</p>
      <Link href="/browse" className="focus-ring mt-4 inline-flex min-h-11 items-center rounded-xl bg-garden px-4 py-2 font-bold text-white">Clear filters</Link>
    </div>
  ) : <EmptyListings />;
  return (<SiteShell><section className="mx-auto max-w-6xl px-4 py-8 sm:px-6"><h1 className="font-display text-3xl font-bold">Browse nearby listings</h1><div className="mt-5"><SearchPanel key={JSON.stringify([q, location, category, offerType, radius])} initialQ={q} initialLocation={location} initialCategory={category} initialOffer={offerType} initialRadius={radius} /></div><p className="mt-5 text-sm text-muted">{listings.length} listing{listings.length === 1 ? "" : "s"}</p><div className="mt-4">{listings.length ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{listings.map((listing) => <ListingCard key={listing.id} listing={listing} />)}</div> : empty}</div></section></SiteShell>);
}
