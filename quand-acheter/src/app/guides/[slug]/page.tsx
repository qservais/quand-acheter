import { notFound } from "next/navigation";
import { GUIDES } from "@/lib/guides";
import { navCategories } from "@/lib/data";
import { SITE_NAME, SITE_URL } from "../../../../config/site.mjs";
export const dynamicParams = false;
export const generateStaticParams = () => GUIDES.map((g) => ({ slug: g.slug }));
const get = (s: string) => GUIDES.find((g) => g.slug === s);
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const g = get((await params).slug); if (!g) return {};
  return { title: g.title, description: g.description, alternates: { canonical: `/guides/${g.slug}/` } };
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const g = get((await params).slug); if (!g) notFound();
  const ld = { "@context": "https://schema.org", "@type": "Article", headline: g.title, description: g.description, dateModified: g.updated, datePublished: g.updated, inLanguage: "fr-BE", mainEntityOfPage: `${SITE_URL}/guides/${g.slug}/`, author: { "@type": "Organization", name: SITE_NAME }, publisher: { "@id": `${SITE_URL}/#org` } };
  return (<article className="guide"><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    <nav className="pp-crumb" aria-label="Fil d’Ariane"><a href="/">Accueil</a><span aria-hidden="true">/</span><a href="/guides/">Guides</a></nav><h1>{g.title}</h1><p className="muted">Mis à jour le <time dateTime={g.updated}>{new Date(g.updated).toLocaleDateString("fr-BE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}</time></p><p className="lead">{g.answer}</p>
    {g.sections.map((s) => <section key={s.h}><h2>{s.h}</h2>{s.p.map((t) => <p key={t}>{t}</p>)}</section>)}
    <section className="sources"><h2>Sources</h2><ul role="list">{g.sources.map((s) => <li key={s.url}><a href={s.url} rel="noopener">{s.name}</a></li>)}</ul></section>
        <h2>Par catégorie</h2><p className="chips">{navCategories.map((c) => <a key={c.slug} href={`/meilleur-moment-pour-acheter/${c.slug}/`}>{c.name}</a>)}</p>
  </article>);
}
