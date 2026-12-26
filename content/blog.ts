export type BlogLocale = "en" | "es";

type LocalizedText = {
  title: string;
  excerpt: string;
  paragraphs: string[];
  stepsTitle: string;
  steps: string[];
  closing: string;
  imageAlt: string;
};

export const blogPosts = [
  {
    slug: { en: "before-you-toss-it", es: "antes-de-tirarlo" },
    date: "2026-12-26",
    image: "/images/blog/stacked-terracotta-pots.jpg",
    photo: { photographer: "Anna Khomutova", source: "https://www.pexels.com/photo/vertical-shot-of-pile-of-ceramic-flower-pots-5780833/", license: "https://www.pexels.com/license/" },
    source: { name: "Keep Sevier Beautiful", url: "https://keepsevierbeautiful.org/waste-reduction-amp-recycling" },
    en: {
      title: "Before you toss it, see if a neighbor needs it",
      excerpt: "Give those spare garden pots, seed trays and hand tools another season of use.",
      paragraphs: [
        "A quiet winter afternoon is a good time to open the garden shed and sort the things you won't use next spring. A few spare pots, a seed tray or a hand trowel might be exactly what a neighbor needs to start a garden.",
        "Keep Sevier Beautiful encourages people to reduce waste by reusing and repairing items before throwing them away. Its waste-reduction page describes practical education and community reuse efforts. You don't have to wait for an event to put that idea to work at home.",
      ],
      stepsTitle: "Three small things you can do today",
      steps: [
        "Choose a few usable items. Clean and dry empty pots and trays. Set aside anything broken, unsafe or contaminated instead of offering it to someone else.",
        "Take an honest photo. Note sizes, condition and whether any parts are missing. Mention whether you want to trade the item or give it away.",
        "Browse or post on Local Trade Garden. Agree on the exchange directly with the other person, and choose a sensible public meeting place when practical.",
      ],
      closing: "Someone's spare tray could become another family's first tomato plant. There is no need to buy something new when a usable item already exists nearby.",
      imageAlt: "Several empty terracotta garden pots stacked together.",
    },
    es: {
      title: "Antes de tirarlo, piensa si un vecino lo necesita",
      excerpt: "Dales otra temporada de uso a las macetas, bandejas de semillero y herramientas que te sobran.",
      paragraphs: [
        "Una tarde tranquila de invierno es una buena ocasión para ordenar el cobertizo y apartar lo que no vas a usar la próxima primavera. Unas macetas, una bandeja de semillero o una palita de jardín pueden ser justo lo que un vecino necesita para empezar su huerto.",
        "Keep Sevier Beautiful anima a reducir los residuos reutilizando y reparando objetos antes de desecharlos. En su página sobre reducción de residuos describe actividades educativas e iniciativas comunitarias para fomentar la reutilización. No hace falta esperar a un evento para poner esta idea en práctica en casa.",
      ],
      stepsTitle: "Tres cosas sencillas que puedes hacer hoy",
      steps: [
        "Elige algunos objetos en buen estado. Limpia y seca las macetas vacías y las bandejas. Aparta todo lo que esté roto, sea peligroso o esté contaminado, en vez de ofrecérselo a otra persona.",
        "Haz una foto que muestre su estado real. Anota el tamaño, el estado y si faltan piezas. Indica si quieres intercambiar el objeto o regalarlo.",
        "Explora o publica en Local Trade Garden. Acuerda el intercambio directamente con la otra persona y, si es posible, elige un lugar público adecuado para encontrarse.",
      ],
      closing: "Una bandeja que te sobra puede servir para que otra familia cultive su primera tomatera. No hace falta comprar algo nuevo cuando cerca de casa ya hay un objeto que se puede aprovechar.",
      imageAlt: "Varias macetas vacías de terracota, apiladas unas sobre otras.",
    },
  },
] satisfies Array<{
  slug: Record<BlogLocale, string>;
  date: string;
  image: string;
  photo: { photographer: string; source: string; license: string };
  source: { name: string; url: string };
  en: LocalizedText;
  es: LocalizedText;
}>;

export type BlogPost = (typeof blogPosts)[number];
export const blogIndexPath = (locale: BlogLocale) => locale === "es" ? "/es/blog" : "/blog";
export const blogPostPath = (locale: BlogLocale, post: BlogPost) => `${blogIndexPath(locale)}/${post.slug[locale]}`;
export const findBlogPost = (locale: BlogLocale, slug: string) => blogPosts.find(post => post.slug[locale] === slug);

export function blogAlternates(locale: BlogLocale, post?: BlogPost) {
  const en = post ? blogPostPath("en", post) : blogIndexPath("en");
  const es = post ? blogPostPath("es", post) : blogIndexPath("es");
  return { canonical: locale === "es" ? es : en, languages: { en, es, "x-default": en } };
}
export const blogIndexText = {
  en: { title: "Grow, trade & share", label: "Local Trade Garden blog", description: "Small, practical ways to grow, reuse and share with your neighbors." },
  es: { title: "Cultiva, intercambia y comparte", label: "Blog de Local Trade Garden", description: "Ideas sencillas para cultivar, reutilizar y compartir con tus vecinos." },
};
