import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd, PageHero } from "@/components/PageBlocks";
import { Section } from "@/components/Section";
import { SiteShell } from "@/components/SiteShell";
import { email, siteUrl } from "@/content/site";

export const metadata: Metadata = {
  title: "Contact | Local Trade Garden",
  description: "Contact Local Trade Garden with questions, concerns or local partner interest.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: "Contact | Local Trade Garden",
    description: "Contact Local Trade Garden with questions, concerns or local partner interest.",
    url: "/contact",
  },
};

export default function ContactPage() {
  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Contact | Local Trade Garden",
    url: `${siteUrl}/contact`,
    description: metadata.description,
  };

  return (
    <SiteShell>
      <JsonLd data={webPageSchema} />
      <PageHero
        eyebrow="Contact"
        title="Ask a simple question."
        intro={`Reach Local Trade Garden at ${email} or send a general inquiry through our form.`}
      />
      <Section
        title="Contact form"
        intro="Ask a general question, suggest an improvement or reach out about local partner interest."
        className="bg-white/70"
      >
        <div className="rounded-[20px] border border-soil/20 bg-card p-5 shadow-card sm:p-7">
          <h2 className="font-display text-2xl font-bold text-deep">Send a general or partner inquiry</h2>
          <p className="mt-3 leading-7 text-deep">Opens Google Forms. Your submitted information is saved privately for review and reply. Do not include payment data, passwords, IDs or private buyer/seller records.</p>
          <a href="https://docs.google.com/forms/d/e/1FAIpQLSelYeXeAjLuhi5MTzem92SNAf_sRIWzIQdRmTpBKIe7auPBoQ/viewform" className="focus-ring mt-5 inline-flex min-h-12 items-center rounded-lg border-2 border-deep bg-garden px-7 py-3 text-base font-bold text-white shadow-card transition hover:bg-deep">Open inquiry form</a>
          <p className="mt-4 leading-7">Or email us directly at <a className="underline" href={`mailto:${email}`}>{email}</a>.</p>
          <p className="mt-3 text-sm leading-6 text-deep">For a listing concern, use <Link className="underline" href="/report">Report</Link>. For account or seller messages, use the existing platform tools.</p>
        </div>
      </Section>
    </SiteShell>
  );
}
