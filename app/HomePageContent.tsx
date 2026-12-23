import Link from "next/link";
import { JsonLd } from "@/components/PageBlocks";
import { EmptyListings, ListingCard } from "@/components/ListingCard";
import { SearchPanel } from "@/components/SearchPanel";
import { SiteShell } from "@/components/SiteShell";
import { CATEGORIES } from "@/lib/catalog";
import { isPublicListing } from "@/lib/listings";
import { loadStore } from "@/lib/store";
import { siteUrl } from "@/content/site";

import { browseHref, copy, type Locale } from "@/lib/locales";

export async function HomePageContent({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const store = await loadStore();
  const recent = store.listings.filter(isPublicListing).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6);
  return (
    <SiteShell locale={locale}>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebSite", name: "Local Trade Garden", url: siteUrl, potentialAction: { "@type": "SearchAction", target: siteUrl + "/browse?q={search_term_string}", "query-input": "required name=search_term_string" } }} />
      <section className="home-hero border-b border-borderwarm px-4 py-12 sm:px-6 sm:py-16">
        <div className="home-hero-panel mx-auto max-w-5xl rounded-2xl p-6 text-center sm:p-10">
          <p className="text-sm font-bold uppercase tracking-wide text-deep">{t.promise}</p>
          <h1 className="font-display mt-3 text-4xl font-bold leading-tight sm:text-5xl">{t.title}</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg leading-8 text-muted">{t.intro}</p>
          <div className="mt-8 text-left"><SearchPanel compact locale={locale} /></div>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href={browseHref(locale)} className="focus-ring inline-flex min-h-12 items-center justify-center rounded-xl border-2 border-garden px-5 font-bold">{t.browseAll}</Link>
            <Link href="/sell" className="focus-ring inline-flex min-h-12 items-center justify-center rounded-xl bg-garden px-5 font-bold text-white">{t.post}</Link>
          </div>
        </div>
      </section>
      <nav aria-label={locale === "es" ? "Recursos gratuitos" : locale === "en" ? "Free resources" : t.how} className="mx-auto max-w-6xl px-4 pt-5 sm:px-6 flex flex-wrap gap-3">
        <Link href="/how-it-works" className="focus-ring inline-flex min-h-11 items-center rounded-xl border border-borderwarm px-4 py-2 font-bold">{t.how}{locale !== "en" && <span lang="en" className="ml-2 text-sm font-normal">(English)</span>}</Link>
        <Link href="/safety" className="focus-ring inline-flex min-h-11 items-center rounded-xl border border-borderwarm px-4 py-2 font-bold">{t.safety}{locale !== "en" && <span lang="en" className="ml-2 text-sm font-normal">(English)</span>}</Link>
      </nav>
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <h2 className="font-display text-2xl font-bold">{t.byCategory}</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((c, i) => <Link key={c.slug} href={locale === "en" ? `/c/${c.slug}` : browseHref(locale, { category: c.slug })} className="category-card category-food focus-ring rounded-2xl p-5"><h3 className="text-lg font-bold">{t.categories[i]}</h3></Link>)}
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
        <h2 className="font-display text-2xl font-bold">{t.recent}</h2>
        <div className="mt-4">{recent.length ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{recent.map((listing) => <ListingCard key={listing.id} listing={listing} locale={locale} />)}</div> : <EmptyListings locale={locale} />}</div>
      </section>
    </SiteShell>
  );
}
