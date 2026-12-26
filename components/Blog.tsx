import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SiteShell } from "@/components/SiteShell";
import { blogAlternates, blogIndexPath, blogIndexText, blogPostPath, blogPosts, type BlogLocale, type BlogPost } from "@/content/blog";

export function blogIndexMetadata(locale: BlogLocale): Metadata {
  return {
    title: `${blogIndexText[locale].label} | Local Trade Garden`,
    description: blogIndexText[locale].description,
    alternates: blogAlternates(locale),
  };
}
export function blogPostMetadata(locale: BlogLocale, post: BlogPost): Metadata {
  const text = post[locale];
  return {
    title: `${text.title} | Local Trade Garden`,
    description: text.excerpt,
    alternates: blogAlternates(locale, post),
    openGraph: {
      title: text.title,
      description: text.excerpt,
      type: "article",
      publishedTime: post.date,
      images: [{ url: post.image, width: 1200, height: 720, alt: text.imageAlt }],
    },
  };
}
function DateLabel({ date, locale }: { date: string; locale: BlogLocale }) {
  return <time dateTime={date}>{new Intl.DateTimeFormat(locale === "es" ? "es-US" : "en-US", {
    dateStyle: "long", timeZone: "UTC",
  }).format(new Date(date + "T00:00:00Z"))}</time>;
}
function BlogPicture({ post, locale, priority = false }: { post: BlogPost; locale: BlogLocale; priority?: boolean }) {
  return (
    <figure className="m-0">
      <Image src={post.image} alt={post[locale].imageAlt} width={1200} height={720}
        className="block h-auto w-full rounded-xl border border-borderwarm bg-white" unoptimized priority={priority} />
      <figcaption className="mt-2 text-sm leading-6 text-muted">
        {locale === "es" ? "Foto ilustrativa: " : "Illustrative photo: "}
        <a href={post.photo.source} className="focus-ring underline">{post.photo.photographer}/Pexels</a>
        {" · "}<a href={post.photo.license} className="focus-ring underline">{locale === "es" ? "Licencia" : "License"}</a>.
        {locale === "es" ? " Los objetos no forman parte de ningún anuncio." : " Items are not a listing."}
      </figcaption>
    </figure>
  );
}
function SwitchLanguage({ locale, post }: { locale: BlogLocale; post?: BlogPost }) {
  const other = locale === "en" ? "es" : "en";
  return <Link href={post ? blogPostPath(other, post) : blogIndexPath(other)}
    hrefLang={other} lang={other}
    className="focus-ring inline-flex min-h-11 items-center rounded-lg border border-borderwarm px-3 font-bold text-deep underline">
    {other === "es" ? "Leer en español" : "Read in English"}
  </Link>;
}
export function BlogIndex({ locale }: { locale: BlogLocale }) {
  const t = blogIndexText[locale];
  const es = locale === "es";
  const posts = [...blogPosts].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <SiteShell locale={locale}>
      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6" aria-labelledby="blog-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-bold uppercase tracking-wide text-garden">{t.label}</p>
          <SwitchLanguage locale={locale} />
        </div>
        <h1 id="blog-title" className="mt-3 font-display text-3xl font-bold leading-tight text-deep sm:text-4xl">{t.title}</h1>
        <p className="mt-3 max-w-2xl text-lg leading-8 text-muted">{t.description}</p>
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {posts.map(post => (
            <article key={post.slug.en} className="min-w-0 rounded-2xl border border-borderwarm bg-card p-4 shadow-card">
              <BlogPicture post={post} locale={locale} />
              <p className="mt-4 text-sm font-bold text-muted"><DateLabel locale={locale} date={post.date} /></p>
              <h2 className="mt-2 font-display text-xl font-bold text-deep">
                <Link href={blogPostPath(locale, post)} className="focus-ring inline-flex min-h-11 items-center underline">{post[locale].title}</Link>
              </h2>
              <p className="mt-2 leading-7">{post[locale].excerpt}</p>
              <Link href={blogPostPath(locale, post)} className="focus-ring mt-4 inline-flex min-h-11 items-center rounded-full bg-garden px-4 py-2 font-bold text-white">{es ? "Leer el artículo" : "Read the article"}</Link>
            </article>
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
export function BlogArticle({ locale, post }: { locale: BlogLocale; post: BlogPost }) {
  const text = post[locale];
  const es = locale === "es";
  return (
    <SiteShell locale={locale}>
      <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href={blogIndexPath(locale)} className="focus-ring inline-flex min-h-11 items-center font-bold text-deep underline">{es ? "Volver al blog" : "Back to the blog"}</Link>
          <SwitchLanguage locale={locale} post={post} />
        </div>
        <p className="mt-5 text-sm font-bold text-garden">{blogIndexText[locale].label} · <DateLabel locale={locale} date={post.date} /></p>
        <h1 className="mt-3 font-display text-3xl font-bold leading-tight text-deep sm:text-4xl">{text.title}</h1>
        <p className="mt-3 text-lg leading-8 text-muted">{text.excerpt}</p>
        <div className="my-7"><BlogPicture post={post} locale={locale} priority /></div>
        <div className="grid gap-5 leading-8">
          {text.paragraphs.map(p => <p key={p}>{p}</p>)}
          <section>
            <h2 className="font-display text-2xl font-bold leading-tight text-deep">{text.stepsTitle}</h2>
            <ol className="mt-4 list-decimal space-y-3 pl-6">
              {text.steps.map(step => <li key={step}>{step}</li>)}
            </ol>
          </section>
          <p>{text.closing}</p>
          <div className="flex flex-wrap gap-3">
            <Link href={es ? "/browse?lang=es" : "/browse"} className="focus-ring inline-flex min-h-11 items-center rounded-full bg-garden px-4 py-2 font-bold text-white">
              {es ? "Explorar anuncios" : "Browse listings"}
            </Link>
            <Link href="/sell" className="focus-ring inline-flex min-h-11 items-center rounded-full border border-garden px-4 py-2 font-bold text-deep">
              {es ? "Publicar un anuncio (en inglés)" : "Post a listing"}
            </Link>
          </div>
          <aside className="rounded-xl border border-borderwarm bg-linen p-4 text-sm leading-6 text-muted">
            <h2 className="font-bold text-deep">{es ? "Fuente y transparencia" : "Source and disclosure"}</h2>
            <p className="mt-2">{es ? "Fuente consultada el 26 de diciembre de 2026: " : "Source reviewed December 26, 2026: "}
              <a href={post.source.url} className="focus-ring font-bold text-deep underline">{post.source.name} ({es ? "página en inglés" : "waste reduction and recycling"})</a>.
            </p>
            <p className="mt-2">{es ? "Artículo independiente, sin patrocinio. No anuncia ningún evento, oferta ni disponibilidad de artículos, ni implica afiliación con la organización citada." : "Independent, unsponsored editorial. This post is not an event announcement, a listing or a claim of item availability. No affiliation with the cited organization is implied."}</p>
          </aside>
        </div>
      </article>
    </SiteShell>
  );
}
