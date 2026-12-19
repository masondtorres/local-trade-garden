import type { Metadata } from "next";
import { siteUrl } from "@/content/site";
import { alternates } from "@/lib/locales";
import { HomePageContent } from "./HomePageContent";
export const metadata: Metadata = {
  title: "Local Trade Garden | Grow Local. Trade Local. Eat Local.",
  description: "Find, sell, trade, or give away garden goods near you.",
  alternates: { canonical: "/", languages: alternates },
  openGraph: { title: "Local Trade Garden", description: "Find, sell, trade or give away garden goods near you.", url: siteUrl, siteName: "Local Trade Garden", type: "website" },
  twitter: { card: "summary", title: "Local Trade Garden", description: "Find, sell, trade or give away garden goods near you." },
};

export default function Page() { return <HomePageContent locale="en" />; }
