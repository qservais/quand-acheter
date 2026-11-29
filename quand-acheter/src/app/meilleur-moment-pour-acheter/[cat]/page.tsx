import type { Metadata } from "next";
import { SITE_URL } from "../../../../config/site.mjs";
import { notFound } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import { ldJson, set } from "@/lib/market";
import { inStock, categories, navCategories, category, byCategory, withVerdict, MONTHS } from "@/lib/data";

export const dynamicParams = false;
export function generateStaticParams() { return categories.map((c) => ({ cat: c.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ cat: string }> }): Promise<Metadata> {
  const c = category((await params).cat); if (!c) return {};
  return { title: `Meilleur moment pour acheter des ${c.name.toLowerCase()} en ${new Date().getFullYear()}`,
    description: `Quand acheter des ${c.name.toLowerCase()} au meilleur prix ? Mois les plus favorables, verdicts produit par produit et historique des prix.`,
    alternates: { canonical: `/meilleur-moment-pour-acheter/${c.slug}/` } };
}
export default async function Page({ params }: { params: Promise<{ cat: string }> }) {
  const c = category((await params).cat); if (!c) notFound();
  const ps = byCategory(c.slug).map(withVerdict);
  const order = { good: 0, ok: 1, wait: 2, none: 3 } as const;
  ps.sort((a, b) => Number(inStock(b)) - Number(inStock(a)) || order[a.v.tone] - order[b.v.tone]);
  return (<>
    <h1>Quand acheter des {c.name.toLowerCase()} ?</h1>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson({ "@context": "https://schema.org", "@type": "ItemList", name: c.name, itemListElement: ps.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: `${SITE_URL}/produit/${p.slug}/` })) }) }} />
    <nav className="rail" aria-label="Autres catégories">{navCategories.map((x) => { const f = byCategory(x.slug).find((p) => p.image && !/apple tv|shield/i.test(p.name)); return <a key={x.slug} href={`/meilleur-moment-pour-acheter/${x.slug}/`} aria-current={x.slug === c.slug ? "page" : undefined}>{f?.image && <i><img src={f.image} srcSet={set(f.image)} sizes="132px" alt="" width={132} height={132} loading="lazy" /></i>}<span>{x.name}</span></a>; })}</nav>
    {ps.length ? <div className="products edge full">{ps.map((p, i) => <ProductCard key={p.id} p={p} lead={i < 2} />)}</div> : <p className="muted">Les premiers produits arrivent avec le prochain relevé.</p>}
    <p className="lead">Les meilleurs mois pour acheter des {c.name.toLowerCase()} sont en général {c.bestMonths.map((x) => MONTHS[x - 1]).join(", ")}. {c.why}</p>
    <h2>Les mois les plus favorables</h2>
    <div className="cal">{MONTHS.map((m, i) => <div key={m} className={c.bestMonths.includes(i + 1) ? "best" : ""}>{m}{c.bestMonths.includes(i + 1) && " ✓"}</div>)}</div>
  </>);
}
