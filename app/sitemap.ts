import type { MetadataRoute } from "next";
import { siteUrl } from "@/content/site";
import { blogAlternates, blogIndexPath, blogPostPath, blogPosts, type BlogLocale } from "@/content/blog";
import { CATEGORIES } from "@/lib/catalog";
import { isPublicListing } from "@/lib/listings";
import { loadStore } from "@/lib/store";

import { homeHref, languages } from "@/lib/locales";

// Use current durable inventory after deployment, while retaining main language entries.
export const dynamic = "force-dynamic";

const routes = ["", "/browse", "/how-it-works", "/guidelines", "/safety", "/faq", "/contact", "/pricing", "/terms", "/privacy"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const store = await loadStore();
  const listings = store.listings.filter(isPublicListing);
  const activeCategories = new Set(listings.map((listing) => listing.category));
  const sellerIds = [...new Set(listings.map((listing) => listing.sellerId))];

  return [
    ...languages.filter(l => l !== "en").map(l => ({ url: `${siteUrl}${homeHref(l)}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...routes.map((route) => ({
      url: `${siteUrl}${route}`,
      changeFrequency: "weekly" as const,
      priority: route === "" ? 1 : 0.7,
    })),
    ...(["en", "es"] as const satisfies readonly BlogLocale[]).flatMap(locale => [
      {
        url: `${siteUrl}${blogIndexPath(locale)}`,
        changeFrequency: "weekly" as const,
        alternates: { languages: Object.fromEntries(Object.entries(blogAlternates(locale).languages).map(([language, path]) => [language, siteUrl + path])) },
      },
      ...blogPosts.map(post => ({
        url: `${siteUrl}${blogPostPath(locale, post)}`,
        lastModified: new Date(post.date),
        changeFrequency: "monthly" as const,
        alternates: { languages: Object.fromEntries(Object.entries(blogAlternates(locale, post).languages).map(([language, path]) => [language, siteUrl + path])) },
      })),
    ]),
    ...CATEGORIES.filter((category) => activeCategories.has(category.slug)).map((category) => ({
      url: `${siteUrl}/c/${category.slug}`,
      changeFrequency: "daily" as const,
      priority: 0.6,
    })),
    ...listings.map((listing) => ({
      url: `${siteUrl}/l/${listing.slug}`,
      lastModified: new Date(listing.updatedAt),
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
    ...sellerIds.map((sellerId) => ({
      url: `${siteUrl}/u/${sellerId}`,
      changeFrequency: "daily" as const,
      priority: 0.5,
    })),
  ];
}
