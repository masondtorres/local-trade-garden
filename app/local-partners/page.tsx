import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
export const metadata: Metadata = { title: "Local partners | Local Trade Garden" };
export default function Page() {
  return (<SiteShell><section className="mx-auto max-w-3xl px-4 py-10"><h1 className="font-display text-4xl font-bold">Local partners</h1><p className="mt-4 leading-7">Nurseries, farms and markets can later have public profiles. <a className="underline" href="mailto:masondtorres@duck.com">Email masondtorres@duck.com</a> if you want in, or use the general and partner inquiry form.</p><a href="https://docs.google.com/forms/d/e/1FAIpQLSelYeXeAjLuhi5MTzem92SNAf_sRIWzIQdRmTpBKIe7auPBoQ/viewform" className="focus-ring mt-5 inline-flex min-h-12 items-center rounded-lg border-2 border-deep bg-garden px-7 py-3 text-base font-bold text-white shadow-card transition hover:bg-deep">Send a partnership inquiry</a><p className="mt-3 text-sm leading-6">This opens Google Forms and saves your submitted information privately for review and reply. Do not include sensitive records.</p></section></SiteShell>);
}
