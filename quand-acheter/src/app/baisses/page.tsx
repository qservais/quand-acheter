import VoirMagasin from "@/components/VoirMagasin";
import Icon from "@/components/Icon";
import { page as share } from "@/lib/share";
import ProductCard from "@/components/ProductCard";
import { deals, moves } from "@/lib/deals";
import FiltreBaisses from "@/components/FiltreBaisses";
import { navCategories, eur, meta } from "@/lib/data";
import { ldJson } from "@/lib/market";
import { SITE_URL } from "../../../config/site.mjs";
export const metadata = share({ title: "Les vraies promos du jour", description: `${deals.length.toLocaleString("fr-BE")} produits high-tech au plus bas connu en Belgique, vérifiés sur leur historique de prix.`, path: "/baisses/", img: "baisses", feed: "/baisses.xml" });
const le = (d: string) => new Date(d).toLocaleDateString("fr-BE", { day: "numeric", month: "long", timeZone: "UTC" }).replace(/^1 /, "1er ");
export default function Page() {
  const day = meta().lastRun?.slice(0, 10) ?? "";
  const rayons = navCategories.map((c) => ({ c, l: deals.filter((x) => x.p.category === c.slug) })).filter((r) => r.l.length > 0).sort((a, b) => b.l.length - a.l.length);
  // lead : les deux premières cartes de la page chargent leur photo tout de suite (c'est l'image principale du premier écran).
  const card = (x: (typeof deals)[number], lead = false) => <div key={x.p.id} className="deal" data-p={x.p.v.current}><ProductCard type p={x.p} lead={lead} /><p><b>−{Math.round(x.d.off * 100)} %</b> par rapport à son prix habituel, {eur(x.d.median)}</p><VoirMagasin p={x.p} zone="baisses" /></div>;
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson({ "@context": "https://schema.org", "@type": "ItemList", name: "Baisses de prix", itemListElement: deals.slice(0, 30).map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.p.name, url: `${SITE_URL}/produit/${x.p.slug}/` })) }) }} />
    <h1 className="h-ic"><Icon id="baisses" className="ic-xl" /><span>Les vraies promos du jour</span></h1>
    <p className="lead">{moves.length > 0 && `${moves.length.toLocaleString("fr-BE")} produits moins chers qu’au relevé précédent. `}{deals.length.toLocaleString("fr-BE")} au plus bas prix connu et nettement sous leur prix habituel.</p>
    <nav className="bx-cats" aria-label="Aller à un rayon"><div className="chips">{rayons.map(({ c, l }) => <a key={c.slug} href={`#${c.slug}`}>{c.name} <small>{l.length}</small></a>)}</div></nav>
    <div className="bx-t"><p className="stat">Relevé du <time dateTime={day}>{new Date(day).toLocaleDateString("fr-BE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}</time>.</p>
    <FiltreBaisses /></div>
    {moves.length > 0 && <section className="bx-s bx-mv"><h2>Moins cher depuis le relevé précédent</h2><div className="products">{moves.slice(0, 12).map((x, i) => <div key={x.p.id} className="deal" data-p={x.to}><ProductCard type p={x.p} lead={i < 2} /><p>{eur(x.from)} au relevé précédent, <b>−{Math.round((1 - x.to / x.from) * 100)} %</b>{x.deja && <> : retour au prix du {le(x.deja.d)}</>}</p><VoirMagasin p={x.p} zone="baisses" /></div>)}</div></section>}
    {(deals.length > 12 || rayons.reduce((a, r) => a + r.l.length, 0) < deals.length) && <section className="bx-s"><h2>Les plus fortes, sous le prix habituel</h2><div className="products">{deals.slice(0, 4).map((x, i) => card(x, !moves.length && i < 2))}</div></section>}
    {rayons.map(({ c, l }) => <section key={c.slug} id={c.slug} className="lot bx-lot bx-s"><h2>{c.name}</h2><div className="products">{l.slice(0, 4).map((x) => card(x))}</div>
      {/* Au-delà de quatre promos, la suite du rayon est repliée, liens gardés dans la page. */}
      {l.length > 4 && <details className="plus-d"><summary>{l.length === 5 ? "Voir l’autre produit" : `Voir les ${l.length - 4} autres produits`}</summary><div className="products">{l.slice(4).map((x) => card(x))}</div></details>}</section>)}</>);
}
