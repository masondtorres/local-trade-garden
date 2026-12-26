import Link from "next/link";
import { Flower2, Menu } from "lucide-react";
import { email, footerLinks, navLinks, promiseLine } from "@/content/site";

import { browseHref, copy, homeHref, languageNames, languages, tags, type Locale } from "@/lib/locales";
const networkLinks=[["Smoky Insider","https://smokyinsider.com/"],["HikeSmoky","https://hikesmoky.com/"],["Coal Bucket Whiskey","https://coalbucketwhiskey.com/"],["Vols4Vets","https://vols4vets.com/"],["GT Playbook","https://gtplaybook.com/"],["Towers Books","https://towersbooks.com/"],["Mason D. Torres","https://masondtorres.com/"],["Local Trade Garden","https://localtradegarden.com/"]];
const networkLabels={en:["Our Websites","Veterans","Free Resources"],es:["Nuestros sitios","Veteranos","Recursos gratuitos"],de:["Unsere Websites","Veteranen","Kostenlose Ressourcen"],"pt-br":["Nossos sites","Veteranos","Recursos gratuitos"],fr:["Nos sites","Anciens combattants","Ressources gratuites"]};
function translatedLink(href: string, label: string, locale: Locale) {
  const t = copy[locale];
  return ({"/":t.home,"/browse":t.browse,"/sell":t.sell,"/how-it-works":t.how,"/guidelines":t.guidelines,"/safety":t.safety,"/faq":t.faq,"/contact":t.contact,"/pricing":t.pricing,"/terms":t.terms,"/privacy":t.privacy,"/account":t.account,"/login":t.login} as Record<string, string>)[href] ?? label;
}
function localLink(href: string, locale: Locale) {
  return href === "/" ? homeHref(locale) : href === "/browse" ? browseHref(locale) : href;
}
export function Header({ locale = "en", search }: { locale?: Locale; search?: Record<string, string> } = {}) {
  const t = copy[locale];
  const network=networkLabels[locale] ?? networkLabels.en;
  const desktopLinks = navLinks.filter((link) => link.href !== "/sell");
  return (
    <header className="site-header sticky top-0 z-50 border-b border-borderwarm px-4 py-3 backdrop-blur sm:px-6">
      <nav aria-label={network[0]} className="mx-auto max-w-6xl" style={{display:"flex",alignItems:"center",gap:"10px",flexWrap:"wrap",marginBottom:"6px",fontSize:"14px",fontWeight:700}}>
        <details style={{position:"relative"}}><summary className="focus-ring" style={{cursor:"pointer",minHeight:"44px",display:"flex",alignItems:"center",gap:"6px",padding:"6px 10px"}}>{network[0]} <span aria-hidden="true">⌄</span></summary><div style={{position:"absolute",top:"100%",left:0,zIndex:70,width:"min(260px,calc(100vw - 40px))",maxHeight:"45vh",overflowY:"auto",background:"#fff",border:"1px solid currentColor",borderRadius:"8px",boxShadow:"0 8px 24px #0002",padding:"4px"}}>{networkLinks.map(([name,url])=><a key={url} href={url} className="focus-ring" aria-current={name==="Local Trade Garden"?"page":undefined} style={{...{display:"flex",alignItems:"center",minHeight:"44px",padding:"6px 10px",textDecoration:"none"},background:name==="Local Trade Garden"?"#F7EEF2":undefined}}>{name}</a>)}</div></details>
        <a className="focus-ring" href="https://vols4vets.com/" style={{display:"flex",alignItems:"center",minHeight:"44px",padding:"6px 10px",textDecoration:"none"}}>{network[1]}</a><a className="focus-ring" href="https://towersbooks.com/resources" style={{display:"flex",alignItems:"center",minHeight:"44px",padding:"6px 10px",textDecoration:"none"}}>{network[2]}</a>
      </nav>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
        <Link href={homeHref(locale)} className="focus-ring flex min-h-11 items-center gap-2 rounded-full">
          <span className="flex size-10 items-center justify-center rounded-full bg-garden text-white">
            <Flower2 aria-hidden="true" size={20} />
          </span>
          <span className="font-display text-base font-bold text-garden sm:text-lg">Local Trade Garden</span>
        </Link>
        <nav className="hidden items-center gap-5 text-sm font-bold md:flex" aria-label={t.main}>
          {desktopLinks.map((link) => (
            <Link key={link.href} href={localLink(link.href, locale)} className="focus-ring rounded-full py-2 hover:text-garden">{translatedLink(link.href, link.label, locale)}</Link>
          ))}
          <Link href="/account" className="focus-ring rounded-full py-2 hover:text-garden">{t.account}</Link>
          <Link href="/sell" className="focus-ring rounded-full bg-garden px-4 py-2 text-white">{t.sell}</Link>
        </nav>
        <details className="relative md:hidden">
          <summary className="focus-ring flex min-h-11 list-none items-center gap-2 rounded-full border border-borderwarm bg-card px-4 text-sm font-bold">
            <Menu size={18} aria-hidden="true" />{t.menu}
          </summary>
          <nav className="absolute right-0 mt-3 grid w-56 gap-1 rounded-2xl border border-borderwarm bg-card p-3 shadow-soft">
            {[...navLinks, { href: "/account", label: "Account" }, { href: "/login", label: "Sign in" }].map((link) => (
              <Link key={link.href} href={localLink(link.href, locale)} className="focus-ring min-h-11 rounded-xl px-3 py-3 font-bold">{translatedLink(link.href, link.label, locale)}</Link>
            ))}
          </nav>
        </details>
      </div>
      <nav aria-label={t.language} className="mx-auto mt-3 flex max-w-6xl flex-wrap items-center justify-start gap-1.5 border-t border-borderwarm pt-2 sm:justify-end">
        <span aria-hidden="true" className="mr-1 text-xs font-bold uppercase tracking-wide text-muted">{t.language}</span>
        {languages.filter((l) => l === "en" || l === "es").map((l) => (
          <Link key={l} href={search ? browseHref(l, search) : homeHref(l)} hrefLang={tags[l]} lang={tags[l]} aria-label={languageNames[l]} aria-current={l === locale ? "page" : undefined}
            className={`focus-ring inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border px-2.5 text-xs font-bold ${l === locale ? "border-deep bg-deep text-white" : "border-borderwarm bg-card text-deep"}`}>
            {l.toUpperCase()}
          </Link>
        ))}
      </nav>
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
          <Link href={locale === "es" ? "/es/blog" : "/blog"} className="focus-ring min-h-11 rounded-xl px-2 py-2 text-sm font-bold">{locale === "es" ? "Blog" : locale === "en" ? "Blog" : "Blog (English)"}</Link>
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
