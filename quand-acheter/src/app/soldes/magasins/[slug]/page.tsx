import Remises, { ligneRemise } from "@/components/Remises";
import { soldes } from "@/lib/soldes-selection";
import { navCategories } from "@/lib/data";
import Ariane from "@/components/Ariane";
import LogoMarchand from "@/components/LogoMarchand";
import Name from "@/components/Name";
import ProductCard from "@/components/ProductCard";
import SoldesSilo from "@/components/SoldesSilo";
import { Chiffres30 } from "@/components/BlocSoldes";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { eur, meta } from "@/lib/data";
import { nextSales } from "@/lib/events";
import { magasinBF } from "@/lib/black-friday";
import { crumbs, ldJson } from "@/lib/market";
import { coherent, page as share } from "@/lib/share";
import { fenetreCourte, jourLong, le, saison, soldesMagasin, soldesMagasins, stats30, vraiesPromosOk } from "@/lib/soldes-silo";
import { brief } from "@/lib/title";
// Fille du silo soldes : les soldes d'un magasin suivi (lib/soldes-silo), calquée sur /black-friday/<magasin>/.
// Ses propres fiches : vraies promos (au moins 5 % sous le plus bas des 30 jours précédents), sinon les prix à viser.
// Indexée si le magasin a assez de fiches suivies (MAG_MIN) ; sinon en ligne, hors index et hors plan du site.
const s = nextSales(), y = s.from.slice(0, 4), sa = saison(s);
export const dynamicParams = false;
export const generateStaticParams = () => soldesMagasins().map((x) => ({ slug: x.m.slug }));
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const x = soldesMagasin((await params).slug); if (!x) return {};
  const m = x.m, pr = x.baisses[0], title = [`Soldes ${m.name} ${y} : vraies remises et prix à viser`, `Soldes ${m.name} ${y} : vraies remises`].find((t) => t.length <= 60) ?? `Soldes ${m.name} ${y}`;
  const ref = pr ? `En promo aujourd’hui : ${brief(pr.p.name, 40)}, −${Math.round(pr.off * 100)} % sous son plus bas des 30 jours (${eur(pr.bas)}). ` : "";
  return coherent({ ...share({ title, description: `${ref}Soldes ${sa} ${y} chez ${m.name} du ${le(s.from)} au ${le(s.to)} : ${x.suivis.length} produit${x.suivis.length > 1 ? "s" : ""} suivi${x.suivis.length > 1 ? "s" : ""} chaque jour, comparés à leur plus bas récent.`, path: x.path, img: `magasin-${m.slug}` }), robots: { index: x.ok, follow: true } });
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const x = soldesMagasin((await params).slug); if (!x) notFound();
  // Pendant les soldes : tous ses produits soldés, rayon par rayon (le mieux fourni d'abord), les huit plus fortes remises visibles et la suite repliée.
  const choix = soldes().filter((r) => x.ids.has(r.chez)), baisses = choix.length ? [] : x.baisses;
  const rayons = navCategories.map((c) => ({ c, l: choix.filter((r) => r.p.category === c.slug) })).filter((r) => r.l.length > 0).sort((a, b) => b.l.length - a.l.length);
  const m = x.m, run = meta().lastRun?.slice(0, 10) ?? "", open = run >= s.from && run <= s.to, bf = magasinBF(m.slug);
  const faq = [{ q: `Quand commencent les soldes chez ${m.name} en ${y} ?`, a: `${m.name} suit les dates légales belges : les ${s.name.toLowerCase()} ${y} vont du ${jourLong(s.from)} au ${jourLong(s.to)}.` },
    { q: `Les soldes ${m.name} sont-ils de vraies promos ?`, a: x.baisses.length ? `Aujourd’hui, ${x.baisses.length} produit${x.baisses.length > 1 ? "s" : ""} ${m.name} ${x.baisses.length > 1 ? "sont" : "est"} au moins 5 % sous leur plus bas prix des 30 jours précédents, sur ${x.suivis.length} suivis chaque jour.` : `Aujourd’hui, aucun des ${x.suivis.length.toLocaleString("fr-BE")} produits ${m.name} suivis chaque jour n’est au moins 5 % sous son plus bas prix des 30 jours précédents. Le tableau donne le prix à viser.` },
    { q: `Comment vérifier un prix soldé chez ${m.name} ?`, a: `Le prix barré doit être le plus bas pratiqué par ${m.name} pendant les 30 jours précédents. Ouvrez la fiche du produit : sa courbe montre chaque prix relevé et son plus bas connu.` }];
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([crumbs(["Soldes", "/soldes/"], [`Soldes ${m.name}`, x.path]), { "@context": "https://schema.org", "@type": "FAQPage", ...(run ? { dateModified: run } : {}), mainEntity: faq.map((q) => ({ "@type": "Question", name: q.q, acceptedAnswer: { "@type": "Answer", text: q.a } })) }]) }} />
    <Ariane l={[["Soldes", "/soldes/"], [`Soldes ${m.name}`, x.path]]} />
    <h1 className="qa-h1" data-logo=""><LogoMarchand nom={m.name} />{`Soldes ${m.name} ${y}`}</h1>
    <p className="lead">{open ? `Les ${s.name.toLowerCase()} ${y} sont en cours jusqu’au ${jourLong(s.to)}.` : `Les ${s.name.toLowerCase()} ${y} ont lieu du ${jourLong(s.from)} au ${jourLong(s.to)}.`} {choix.length > 0 ? `${choix.length.toLocaleString("fr-BE")} produits y sont moins chers que pendant le mois d’avant.` : `Nous relevons chaque jour le prix de ${x.suivis.length} produit${x.suivis.length > 1 ? "s" : ""} ${m.name} et le comparons à son plus bas des 30 jours précédents (la référence légale des réductions) ou, tant que nos relevés sont plus courts, à son plus bas relevé.`}</p>
    <p className="stat">Prix du <time dateTime={run}>{le(run)}</time>.</p>
    {choix.length === 0 && <Chiffres30 s={stats30(x.suivis)} />}
    {choix.length > 0 && <nav className="chips sd-r" aria-label="Rayons soldés">{rayons.slice(0, 12).map(({ c, l }) => <a key={c.slug} href={`#r-${c.slug}`}>{c.name} · {l.length}</a>)}</nav>}
    {rayons.map(({ c, l }, i) => <div key={c.slug} id={`r-${c.slug}`}><Remises l={l.slice(0, 8)} titre={c.name} lead={i ? 0 : 2} ensemble />
      {l.length > 8 && <details className="az"><summary>Voir les {l.length - 8} autres</summary><Remises l={l.slice(8)} titre="" ensemble /></details>}</div>)}
    {baisses.length > 0 ? <section><h2>Les vraies promos {m.name} aujourd’hui</h2><div className="products">{baisses.slice(0, 24).map((r) => <div key={r.p.id} className="deal"><ProductCard type p={r.p} />{ligneRemise(r)}</div>)}</div></section>
      : choix.length > 0 ? null : <section><h2>Pas de vraie promo {m.name} aujourd’hui</h2><p>Aucun produit {m.name} suivi n’est aujourd’hui au moins 5 % sous son plus bas prix des 30 jours précédents. Voici le prix à viser pour les produits les plus suivis.</p></section>}
    {choix.length > 0 && <Chiffres30 s={stats30(x.suivis)} />}
    {x.reperes.length > 0 && <><h2>Le prix à viser</h2><div className="qa-wrap" tabIndex={0} role="group" aria-label={`Prix à viser chez ${m.name}`}><table className="qa-table sd-t qa-et"><thead><tr><th scope="col">Produit</th><th scope="col">Aujourd’hui</th><th scope="col">{x.reperes[0] && fenetreCourte(x.reperes[0].depuis, run) ? "Plus bas relevé" : "Plus bas des 30 jours"}</th></tr></thead><tbody>
      {x.reperes.map((r) => <tr key={r.p.id}><th scope="row"><a href={`/produit/${r.p.slug}/`}><Name name={r.p.name} /></a></th><td data-l="Aujourd’hui"><b>{eur(r.prix)}</b></td><td data-l={x.reperes[0] && fenetreCourte(x.reperes[0].depuis, run) ? "Plus bas relevé" : "Plus bas des 30 jours"}>{eur(r.bas)}<small>depuis le {le(r.depuis)}</small></td></tr>)}</tbody></table></div></>}
    <section className="pp-faq qa-faq"><h2>Questions fréquentes</h2>{faq.map((q, i) => <details key={q.q} className="acc" open={i === 0}><summary>{q.q.replace(/ \?/g, " ?")}</summary><p>{q.a}</p></details>)}</section>
    <section><h2>À voir aussi</h2><div className="chips"><a href={m.path}>Tous les prix {m.name}</a>{bf?.ok && <a href={bf.path}>Black Friday chez {m.name}</a>}{vraiesPromosOk() && <a href="/soldes/vraies-promos/">Vraie ou fausse promo ?</a>}</div></section>
    <SoldesSilo ici={x.path} /></>);
}
