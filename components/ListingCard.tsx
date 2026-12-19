import Link from "next/link";
import { CATEGORIES, OFFER_TYPES, categoryLabel, offerLabel } from "@/lib/catalog";
import { locationLabel } from "@/lib/geo";
import { formatPrice } from "@/lib/utils";
import type { Listing } from "@/lib/types";

import { copy, type Locale } from "@/lib/locales";

export function ListingCard({ listing, locale = "en" }: { listing: Listing; locale?: Locale }) {
  const t = copy[locale];
  const photo = listing.photos?.[0];
  return (
    <Link href={`/l/${listing.slug}`} className="category-card focus-ring block overflow-hidden rounded-2xl border border-borderwarm p-4">
      {photo ? <img src={photo} alt={listing.title} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="mb-4 aspect-[4/3] w-full rounded-xl object-cover" /> : null}
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-bold uppercase tracking-wide text-deep">{t.offers[OFFER_TYPES.findIndex(o => o.slug === listing.offerType)] ?? offerLabel(listing.offerType)}</p>
        <p className="text-sm font-bold">{locale !== "en" && listing.offerType === "trade" ? t.tradePrice : locale !== "en" && listing.offerType === "free" ? t.freePrice : formatPrice(listing.offerType, listing.price)}</p>
      </div>
      <h3 className="mt-2 text-lg font-bold leading-6">{listing.title}</h3>
      <p className="mt-2 text-sm text-muted">{t.categories[CATEGORIES.findIndex(c => c.slug === listing.category)] ?? categoryLabel(listing.category)}</p>
      <p className="mt-1 text-sm">{locationLabel(listing)}</p>
    </Link>
  );
}

export function EmptyListings({ actionHref = "/sell", actionLabel, locale = "en" }: { actionHref?: string; actionLabel?: string; locale?: Locale }) {
  const t = copy[locale];
  return (
    <div className="before-trade-panel rounded-2xl p-6 text-center">
      <p className="font-bold">{t.empty}</p>
      <p className="mt-2 text-sm text-muted">{t.emptyHelp}</p>
      <Link href={actionHref} className="focus-ring mt-4 inline-flex min-h-11 items-center rounded-xl bg-garden px-4 py-2 font-bold text-white">{actionLabel ?? t.first}</Link>
    </div>
  );
}
