import VoirMagasin from "@/components/VoirMagasin";
import Ariane from "@/components/Ariane";
import Icon from "@/components/Icon";
import Name from "@/components/Name";
import ProductCard from "@/components/ProductCard";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { category, eur, meta, rond } from "@/lib/data";
import { nextSales } from "@/lib/events";
import { crumbs, date, ldJson } from "@/lib/market";
import { coherent, page as share } from "@/lib/share";
import Remises from "@/components/Remises";
import { soldes } from "@/lib/soldes-selection";
import { enSoldes, promos, rayonsSoldes, soldesRayon, suivis } from "@/lib/soldes";
import { brief } from "@/lib/title";
import { LANGUE } from "@/lib/langue";
import SoldesSilo from "@/components/SoldesSilo";
import { Chiffres30 } from "@/components/BlocSoldes";
import { stats30, vraiesPromosOk } from "@/lib/soldes-silo";
import { tenir } from "@/lib/reponse-prix";
import { sansMarque } from "@/lib/titres";
import { SITE_NAME } from "../../../../config/site.mjs";
import { PAYS } from "@/lib/pays-site";
// Vraies remises des soldes, rayon par rayon : prix du jour contre plus bas relevé des 30 jours précédents.
const s = nextSales(), year = s.from.slice(0, 4);
// « Aspirateurs balais » → « aspirateurs balais » ; « LEGO » et « GPS » gardent leurs majuscules.
const minuscule = (n: string) => /^.[a-zà-ÿ]/.test(n) ? n[0].toLowerCase() + n.slice(1) : n;
export const dynamicParams = false;
export function generateStaticParams() { return rayonsSoldes().map((c) => ({ rayon: c.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ rayon: string }> }): Promise<Metadata> {
  const c = category((await params).rayon); if (!c) return {};
  // « Soldes <rayon> <année> » en tête du titre, comme dans les recherches (« soldes aspirateur balai », « robot aspirateur soldes ») :
  // c’est le sujet de la page, jamais une promesse. « Promos du jour » seulement si un produit est en vraie promo (au moins 5 % sous son plus bas des 30 jours précédents).
  const pr = promos(suivis(c.slug))[0], bas = minuscule(c.name);
  const title = (enSoldes() ? [`Soldes ${bas} ${year} : les vraies remises du jour`, `Soldes ${bas} ${year} : vraies remises`] : pr ? [`Soldes ${bas} ${year} : promos du jour et prix à viser`, `Soldes ${bas} ${year} : promos et prix à viser`] : [`Soldes ${bas} ${year} : les prix à viser en Belgique`, `Soldes ${bas} ${year} : les prix à viser`]).find((t) => t.length <= 60) ?? `Soldes ${bas} ${year}`;
  const ref = enSoldes() || !pr ? "" : `En promo aujourd’hui : ${brief(pr.p.name, 44)}, −${Math.round(pr.off * 100)} % par rapport au plus bas des 30 jours précédents (${rond(pr.bas)}).`;
  // Description : 155 signes au plus, par phrases entières (lib/reponse-prix, tenir) : la promo du jour, les dates des soldes, puis ce que la page compare.
  const m = share({ title, absolute: sansMarque(title, SITE_NAME), description: tenir([ref, `${s.name} ${year} du ${date(s.from)} au ${date(s.to)}.`,
    [`${c.name} en Belgique : le prix du jour comparé au plus bas relevé des 30 jours précédents.`, `${c.name} : prix du jour comparé au plus bas des 30 jours précédents.`]]), path: `/soldes/${c.slug}/`, img: `soldes-${c.slug}` });
  // wanneerkopen.com, déclassé pendant la mise à jour anti-spam de Google des 8-9 décembre 2026 : les gabarits néerlandais les plus minces (soldes par rayon, sélections) restent en ligne mais fermés aux moteurs.
  return (LANGUE as string) === "nl" || c.ferme ? coherent({ ...m, robots: { index: false, follow: true } }) : m;
}
export default async function Page({ params }: { params: Promise<{ rayon: string }> }) {
  const c = category((await params).rayon); if (!c || !rayonsSoldes().some((x) => x.slug === c.slug)) notFound();
  const { baisses, reperes } = soldesRayon(c.slug), run = meta().lastRun?.slice(0, 10) ?? "", open = run >= s.from, sd = soldes().filter((x) => x.p.category === c.slug);
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(crumbs(["Soldes", "/soldes/"], [c.name, `/soldes/${c.slug}/`])) }} />
    <Ariane l={[["Soldes", "/soldes/"], [c.name, `/soldes/${c.slug}/`]]} />
    <h1 className="h-ic"><Icon id="soldes" className="ic-xl" /><span>{open ? `Soldes ${minuscule(c.name)} ${year} : vraies remises` : `Soldes ${minuscule(c.name)} ${year} : les prix à viser`}</span></h1>
    <p className="stat">{open ? `Soldes jusqu’au ${date(s.to)}.` : `Soldes du ${date(s.from)} au ${date(s.to)}.`} Prix du <time dateTime={run}>{date(run)}</time>.</p>
    {sd.length > 0 ? <><Remises l={sd.slice(0, 24)} titre="Moins chers qu’avant les soldes" lead={2} ensemble />{sd.length > 24 && <details className="az"><summary>Voir les {sd.length - 24} autres</summary><Remises l={sd.slice(24)} titre="" ensemble /></details>}</>
      : baisses.length > 0 ? <Remises l={baisses.slice(0, 24)} titre="Sous leur plus bas des 30 jours" />
      : <section><h2>Pas de vraie promo aujourd’hui</h2><p>Aucun produit de ce rayon n’est aujourd’hui moins cher que son plus bas prix des 30 jours précédents. Voici le prix à viser pour les produits les plus suivis.</p>
        <div className="qa-wrap" tabIndex={0} role="group" aria-label="Prix à viser"><table className="qa-table sd-t qa-et"><thead><tr><th scope="col">Produit</th><th scope="col">Aujourd’hui</th><th scope="col">Plus bas relevé</th></tr></thead><tbody>{reperes.map((x) => <tr key={x.p.id}><th scope="row"><a href={`/produit/${x.p.slug}/`}><Name name={x.p.name} /></a></th><td data-l="Aujourd’hui"><b>{eur(x.prix)}</b></td><td data-l="Plus bas relevé">{eur(x.bas)}<small>{x.complet ? "sur les 30 jours précédents" : `depuis le ${date(x.depuis)}`}</small></td></tr>)}</tbody></table></div></section>}
    {LANGUE === "fr" && PAYS === "BE" && <Chiffres30 s={stats30(suivis(c.slug))} />}
    {/* Dates des soldes et règle de calcul : sous les produits, les remises d'abord. */}
    <p className="lead ls-apres">{open ? `${s.name} ${year} en cours jusqu’au ${date(s.to)}.` : `${s.name} ${year} du ${date(s.from)} au ${date(s.to)}.`} En Belgique, une réduction annoncée se calcule sur le prix le plus bas des 30 jours précédents : c’est cette comparaison que nous faisons ici.</p>
    {/* Maillage du silo : l'édition en cours ou à venir mène à la mère /soldes/, le calendrier des périodes suivantes à /soldes/dates/. */}
    <div className="chips"><a href="/soldes/">{s.name} {year}</a>{LANGUE === "fr" && <a href="/soldes/dates/">Calendrier des soldes et règle légale</a>}{LANGUE === "fr" && PAYS === "BE" && vraiesPromosOk() && <a href="/soldes/vraies-promos/">Vraie ou fausse promo ?</a>}<a href={`/meilleur-moment-pour-acheter/${c.slug}/`}>Quand acheter {c.one} ?</a><a href="/baisses/">Les vraies promos du jour</a></div>
    <SoldesSilo ici={`/soldes/${c.slug}/`} /></>);
}
