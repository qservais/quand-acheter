import Ariane from "@/components/Ariane";
import Icon from "@/components/Icon";
import Name from "@/components/Name";
import ProductCard from "@/components/ProductCard";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { category, eur, meta, rond } from "@/lib/data";
import { nextSales } from "@/lib/events";
import { crumbs, date, ldJson } from "@/lib/market";
import { page as share } from "@/lib/share";
import { enSoldes, promos, rayonsSoldes, soldesRayon, suivis } from "@/lib/soldes";
import { brief } from "@/lib/title";
// Vraies remises des soldes, rayon par rayon : prix du jour contre plus bas relevé des 30 jours précédents.
const s = nextSales(), year = s.from.slice(0, 4);
export const dynamicParams = false;
export function generateStaticParams() { return rayonsSoldes().map((c) => ({ rayon: c.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ rayon: string }> }): Promise<Metadata> {
  const c = category((await params).rayon); if (!c) return {};
  // Pendant les soldes, le titre des soldes. Hors soldes, « Promo <rayon> » seulement si un produit est en vraie promo (au moins 5 % sous son plus bas des 30 jours précédents).
  const pr = promos(suivis(c.slug))[0], bas = c.name[0].toLowerCase() + c.name.slice(1);
  const title = enSoldes() ? `${c.name} : vraies remises des ${s.name.toLowerCase()} ${year}` : pr ? [`Promo ${bas} : vraies remises du jour en Belgique`, `Promo ${bas} : vraies remises du jour`].find((t) => t.length <= 70) ?? `Promo ${bas}` : `${c.name} : prix à viser avant les ${s.name.toLowerCase()} ${year}`;
  const ref = enSoldes() || !pr ? "" : `En promo aujourd’hui : ${brief(pr.p.name, 44)}, −${Math.round(pr.off * 100)} % par rapport au plus bas des 30 jours précédents (${rond(pr.bas)}). `;
  return share({ title, description: ref + `${c.name} en Belgique : le prix du jour comparé au plus bas relevé des 30 jours précédents, comme le veut la règle belge des réductions. Soldes du ${date(s.from)} au ${date(s.to)}.`, path: `/soldes/${c.slug}/`, img: `soldes-${c.slug}` });
}
export default async function Page({ params }: { params: Promise<{ rayon: string }> }) {
  const c = category((await params).rayon); if (!c || !rayonsSoldes().some((x) => x.slug === c.slug)) notFound();
  const { baisses, reperes } = soldesRayon(c.slug), run = meta().lastRun?.slice(0, 10) ?? "", open = run >= s.from;
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(crumbs(["Soldes", "/soldes/"], [c.name, `/soldes/${c.slug}/`])) }} />
    <Ariane l={[["Soldes", "/soldes/"], [c.name, `/soldes/${c.slug}/`]]} />
    <h1 className="h-ic"><Icon id="soldes" className="ic-xl" /><span>{c.name} : vraies remises</span></h1>
    <p className="stat">Prix du <time dateTime={run}>{date(run)}</time>.</p>
    {baisses.length > 0 ? <section><h2>Sous leur plus bas des 30 jours</h2><div className="products">{baisses.slice(0, 24).map((x) => <div key={x.p.id} className="deal"><ProductCard p={x.p} /><p><b>−{Math.round(x.off * 100)} %</b> sous le plus bas relevé depuis le {date(x.depuis)} ({eur(x.bas)})</p></div>)}</div></section>
      : <section><h2>Pas de vraie baisse aujourd’hui</h2><p>Aucun produit de ce rayon n’est aujourd’hui moins cher que son plus bas prix des 30 jours précédents. Voici le prix à viser pour les produits les plus suivis.</p>
        <div className="qa-wrap" tabIndex={0} role="group" aria-label="Prix à viser"><table className="qa-table"><thead><tr><th scope="col">Produit</th><th scope="col">Aujourd’hui</th><th scope="col">Plus bas des 30 jours</th></tr></thead><tbody>{reperes.map((x) => <tr key={x.p.id}><th scope="row"><a href={`/produit/${x.p.slug}/`}><Name name={x.p.name} /></a></th><td><b>{eur(x.prix)}</b></td><td>{eur(x.bas)}<small>depuis le {date(x.depuis)}</small></td></tr>)}</tbody></table></div></section>}
    {/* Dates des soldes et règle de calcul : sous les produits, les remises d'abord. */}
    <p className="lead ls-apres">{open ? `${s.name} ${year} en cours jusqu’au ${date(s.to)}.` : `${s.name} ${year} du ${date(s.from)} au ${date(s.to)}.`} En Belgique, une réduction annoncée se calcule sur le prix le plus bas des 30 jours précédents : c’est cette comparaison que nous faisons ici.</p>
    <div className="chips"><a href="/soldes/">Toutes les dates des soldes</a><a href={`/meilleur-moment-pour-acheter/${c.slug}/`}>Quand acheter {c.one} ?</a><a href="/baisses/">Les vraies baisses du jour</a></div></>);
}
