import Link from "next/link";
import { ChevronDown, Flower2, Globe2, Menu } from "lucide-react";
import { email, footerLinks, navLinks, promiseLine } from "@/content/site";

import { browseHref, copy, homeHref, languageNames, languages, tags, type Locale } from "@/lib/locales";
function translatedLink(href: string, label: string, locale: Locale) {
  const t = copy[locale];
  return ({"/":t.home,"/browse":t.browse,"/sell":t.sell,"/how-it-works":t.how,"/guidelines":t.guidelines,"/safety":t.safety,"/faq":t.faq,"/contact":t.contact,"/pricing":t.pricing,"/terms":t.terms,"/privacy":t.privacy,"/account":t.account,"/login":t.login} as Record<string, string>)[href] ?? label;
}
function localLink(href: string, locale: Locale) {
  return href === "/" ? homeHref(locale) : href === "/browse" ? browseHref(locale) : href;
}
export function Header({ locale = "en", search }: { locale?: Locale; search?: Record<string, string> } = {}) {
  const t = copy[locale];

  return (
    <header className="site-header sticky top-0 z-50 border-b border-borderwarm px-4 py-3 backdrop-blur sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <Link href={homeHref(locale)} className="focus-ring flex min-h-11 items-center gap-2 rounded-full">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-garden text-white">
            <Flower2 aria-hidden="true" size={20} />
          </span>
          <span className="font-display text-base font-bold text-garden sm:text-lg">Local Trade Garden</span>
        </Link>
        <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end">
          <details className="relative" name="ltg-header-controls">
            <summary className="focus-ring flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-full border border-deep bg-deep px-3.5 text-sm font-bold text-white [&::-webkit-details-marker]:hidden">
              <Menu size={18} aria-hidden="true" />{t.menu}<ChevronDown size={14} aria-hidden="true" />
            </summary>
            <nav aria-label={t.main} className="absolute left-0 z-10 mt-2 grid w-56 max-w-[calc(100vw-2rem)] gap-1 rounded-2xl border border-borderwarm bg-card p-2 shadow-soft sm:left-auto sm:right-0">
              {[...navLinks, { href: "/account", label: "Account" }, { href: "/login", label: "Sign in" }].map((link) => (
                <Link key={link.href} href={localLink(link.href, locale)} className="focus-ring min-h-11 rounded-xl px-3 py-3 text-sm font-bold hover:bg-[#e7f1e5]">{translatedLink(link.href, link.label, locale)}</Link>
              ))}
            </nav>
          </details>
          <details className="relative" name="ltg-header-controls">
            <summary className="focus-ring flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-full border border-[#95502f] bg-[#fff1d6] px-3.5 text-sm font-bold text-[#62351f] [&::-webkit-details-marker]:hidden">
              <Globe2 size={17} aria-hidden="true" />{t.language}<ChevronDown size={14} aria-hidden="true" />
            </summary>
            <nav aria-label={t.language} className="absolute right-0 z-10 mt-2 grid w-56 max-w-[calc(100vw-2rem)] gap-1 rounded-2xl border border-borderwarm bg-card p-2 shadow-soft">
              {languages.map((l) => (
                <Link key={l} href={search ? browseHref(l, search) : homeHref(l)} hrefLang={tags[l]} lang={tags[l]} aria-current={l === locale ? "page" : undefined}
                  className={`focus-ring flex min-h-11 items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm font-bold ${l === locale ? "bg-deep text-white" : "text-deep hover:bg-[#e7f1e5]"}`}>
                  <span>{languageNames[l]}</span><span aria-hidden="true" className="text-xs">{l.toUpperCase()}</span>
                </Link>
              ))}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}

export function Footer({ locale = "en" }: { locale?: Locale } = {}) {
  const t = copy[locale];
  return (
    <footer className="border-t border-borderwarm bg-card px-4 py-10 sm:px-6">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <p className="font-display text-xl font-bold text-deep">Local Trade Garden</p>
          <p className="mt-2 font-bold">{locale === "en" ? promiseLine : t.promise}</p>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted">{t.smallPrint}</p>
          <p className="mt-3 text-sm"><a className="underline" href={`mailto:${email}`}>{email}</a></p>
          <p className="mt-4 text-sm text-muted">© 2026 Local Trade Garden</p>
        </div>
        <nav className="grid gap-2 sm:grid-cols-2">
          {footerLinks.map((link) => (
            <Link key={link.href} href={localLink(link.href, locale)} className="focus-ring min-h-11 rounded-xl px-2 py-2 text-sm font-bold">{translatedLink(link.href, link.label, locale)}</Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}

export function SiteShell({ children, locale = "en", search }: { children: React.ReactNode; locale?: Locale; search?: Record<string, string> }) {
  return (
    <div lang={tags[locale]}>
      <Header locale={locale} search={search} />
      <main>
        {locale === "en" ? null : <p className="mx-auto max-w-6xl px-4 pt-3 text-sm text-muted sm:px-6">{copy[locale].note}</p>}
        {children}
      </main>
      <Footer locale={locale} />
    </div>
  );
}

export const HomeSiteShell = SiteShell;
