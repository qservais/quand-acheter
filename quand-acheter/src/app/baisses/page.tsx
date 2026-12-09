import Icon from "@/components/Icon";
import { page as share } from "@/lib/share";
import ProductCard from "@/components/ProductCard";
import { deals, moves } from "@/lib/deals";
import { navCategories, eur, meta } from "@/lib/data";
import { ldJson } from "@/lib/market";
import { SITE_URL } from "../../../config/site.mjs";
export const metadata = share({ title: "Les vraies baisses de prix du jour", description: `${deals.length} produits high-tech au plus bas connu en Belgique, vérifiés sur leur historique de prix.`, path: "/baisses/", img: "baisses", feed: "/baisses.xml" });
export default function Page() {
  const day = meta().lastRun?.slice(0, 10) ?? "";
  const rayons = navCategories.map((c) => ({ c, l: deals.filter((x) => x.p.category === c.slug) })).filter((r) => r.l.length > 0).sort((a, b) => b.l.length - a.l.length);
  const card = (x: (typeof deals)[number]) => <div key={x.p.id} className="deal"><ProductCard p={x.p} /><p><b>−{Math.round(x.d.off * 100)} %</b> sous le prix médian connu, {eur(x.d.median)}</p></div>;
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson({ "@context": "https://schema.org", "@type": "ItemList", name: "Baisses de prix", itemListElement: deals.slice(0, 30).map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.p.name, url: `${SITE_URL}/produit/${x.p.slug}/` })) }) }} />
    <h1 className="h-ic"><Icon id="baisses" className="ic-xl" /><span>Les vraies baisses du jour</span></h1>
    <p className="lead">{deals.length} produits en stock au plus bas prix connu.</p>
    <nav className="bx-cats" aria-label="Aller à un rayon"><div className="chips">{rayons.map(({ c, l }) => <a key={c.slug} href={`#${c.slug}`}>{c.name} <small>{l.length}</small></a>)}</div></nav>
    <p className="stat">Relevé du <time dateTime={day}>{new Date(day).toLocaleDateString("fr-BE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}</time>.</p>
    {moves.length > 0 && <section><h2>En baisse depuis le dernier relevé</h2><div className="products">{moves.slice(0, 12).map((x) => <ProductCard key={x.p.id} p={x.p} />)}</div></section>}
    <section><h2>Les plus fortes</h2><div className="products">{deals.slice(0, 12).map(card)}</div></section>
    {rayons.map(({ c, l }) => <section key={c.slug} id={c.slug} className="lot bx-lot"><h2>{c.name}</h2><div className="products">{l.map(card)}</div></section>)}</>);
}
