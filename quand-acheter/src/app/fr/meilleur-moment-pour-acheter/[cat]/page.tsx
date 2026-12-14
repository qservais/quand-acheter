import Icon from "@/components/Icon";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { byCategory, groups, inStock, merchant, MONTHS, withVerdict, type Category, type Product } from "@/lib/data";
import { offresPays, releveFr } from "@/lib/fiche-pays";
import ProductCard from "@/components/ProductCard";
import { ldJson } from "@/lib/market";
import { blackFriday, cyberMonday, nextBlackFriday } from "@/lib/events";
import { feteDesMeres, feteDesPeres, frenchDays, prochainsSoldesFr, soldesFr } from "@/lib/france";
import { SITE_NAME, SITE_URL } from "../../../../../config/site.mjs";
import { sansMarque } from "@/lib/titres";
import { EN_PLUS } from "@/lib/when";
import { PAYS } from "@/lib/pays";
import { rayons, tousRayons, nomFr, imgRayonFr, cap, du, jourFr, Marchands, moisDe, NavFr, NOTE_LIENS, pageFr, universDe } from "../../commun";

export const dynamicParams = false;
// Variante France (scripts/france.mjs) : tous les rayons et leurs produits. Build belge : la section /fr/ d’avant (rayons du menu), servie tant que la France n’est pas en ligne et au retour arrière.
const liste = () => PAYS === "FR" ? tousRayons() : rayons();
export function generateStaticParams() { return liste().map((c) => ({ cat: c.slug })); }
const rayon = (slug: string) => liste().find((c) => c.slug === slug);
// Produits du rayon : d'abord ceux qu'on peut acheter en France (offre en stock d'un magasin qui livre la France : Costway, Gomibo…), puis ceux en stock.
// Les fiches /fr/produit/ donnent les boutiques qui livrent la France.
const MAX = 48;
const rang = (x: Product) => offresPays(x, "FR").some((o) => o.stock) ? 0 : inStock(x) ? 1 : 2;
const annee = () => { const d = new Date(); return d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear(); };
// Les textes des rayons parlent des soldes belges : dates françaises à la place.
const whyFr = (t: string, y: number) => { const [h, e] = soldesFr(y), j = (d: string) => `le ${Number(d.slice(8))} ${MONTHS[Number(d.slice(5, 7)) - 1]}`;
  return t.replace(/le 3 janvier/g, j(h.from)).replace(/le 1er juillet/g, j(e.from)).replace(/en Belgique/g, "en France").replace(/folders jouets/g, "catalogues de jouets"); };
const sans = (one: string) => one.replace(/^(une?|des|le|la|les) /, "");
// Ce qui se passe en France pendant un bon mois de ce rayon.
function periodesFr(c: Category) {
  const now = new Date(), m0 = now.getMonth() + 1, y = now.getFullYear();
  return [...c.bestMonths].map((m) => ({ m, yy: m < m0 ? y + 1 : y })).sort((a, b) => a.yy - b.yy || a.m - b.m).map(({ m, yy }) => {
    const [h, e] = soldesFr(yy), fd = frenchDays(yy);
    const t: Record<number, [string, string]> = {
      1: ["Soldes d’hiver", `${cap(du(h.from, h.to))}. Les modèles de l’année précédente partent en fin de série.`],
      2: ["Après les fêtes", "La demande est au plus bas, les stocks de fin d’année s’écoulent."],
      3: ["Nouvelles gammes", "Les nouveaux modèles arrivent, les anciens baissent."],
      4: ["French Days de printemps", fd.estime ? `Fin avril, vers le ${jourFr(fd.printemps[0])} (dates annoncées quelques semaines avant).` : `${cap(du(fd.printemps[0], fd.printemps[1]))}.`],
      5: ["Fête des mères", `Le ${jourFr(feteDesMeres(yy))} : offres sur la beauté, la cuisine et le petit électroménager.`],
      6: ["Soldes d’été", `${cap(du(e.from, e.to))}. Fête des pères le ${jourFr(feteDesPeres(yy))}.`],
      7: ["Soldes d’été et Prime Day", `Soldes jusqu’au ${jourFr(e.to)}, Prime Day d’Amazon en juillet.`],
      8: ["Rentrée", "Offres étudiantes sur l’informatique et les tablettes, de fin août à mi-septembre."],
      9: ["French Days de la rentrée", "Deuxième édition des French Days, et la génération précédente baisse après les annonces de septembre."],
      10: ["Avant novembre", "Les offres Prime d’octobre lancent la saison des promotions."],
      11: ["Black Friday", `Le ${jourFr(blackFriday(yy))}, jusqu’au Cyber Monday du ${jourFr(cyberMonday(yy))}.`],
      12: ["Fêtes", "Packs et offres de Noël. Commandez avant la mi-décembre."],
    };
    return { mois: `${cap(MONTHS[m - 1])} ${yy}`, on: m === m0, titre: t[m][0], texte: t[m][1] };
  });
}
export async function generateMetadata({ params }: { params: Promise<{ cat: string }> }): Promise<Metadata> {
  const c = rayon((await params).cat); if (!c) return {};
  const titre = `${cap(sans(c.one))} pas cher : bons plans et meilleur moment en ${annee()}`;
  return pageFr({ path: `/fr/meilleur-moment-pour-acheter/${c.slug}/`, img: imgRayonFr(c.slug), title: titre, absolute: sansMarque(titre, SITE_NAME),
    description: `Bons plans ${sans(c.one)} et meilleur moment pour acheter en France : ${moisDe(c.bestMonths)}. Soldes, French Days et Black Friday ${annee()} : les dates, et où comparer les prix.` });
}
export default async function Page({ params }: { params: Promise<{ cat: string }> }) {
  const c = rayon((await params).cat); if (!c) notFound();
  const y = annee(), m = new Date().getMonth() + 1, fav = c.bestMonths.includes(m), next = [...c.bestMonths].sort((a, b) => ((a - m + 12) % 12) - ((b - m + 12) % 12)).find((x) => x !== m) ?? c.bestMonths[0];
  const ps = byCategory(c.slug).sort((a, b) => Number(!a.image) - Number(!b.image) || rang(a) - rang(b)).map(withVerdict), fr = [...new Set(ps.filter(releveFr).map((x) => merchant(x.merchant).name))];
  const why = whyFr(c.why, y), p = periodesFr(c), s = prochainsSoldesFr(), autres = (groups.find((g) => g.list.some((x) => x.slug === c.slug))?.list ?? []).filter((x) => x.slug !== c.slug && rayons().some((r) => r.slug === x.slug)).map(nomFr);
  const faq = [
    { q: `Quel est le meilleur moment pour acheter ${c.one} en France ?`, a: `En général ${moisDe(c.bestMonths)}. ${why}` },
    { q: `Faut-il acheter ${c.one} en ${MONTHS[m - 1]} ?`, a: fav ? `Oui, ${MONTHS[m - 1]} fait partie des mois favorables.` : `Si rien ne presse, attendez ${MONTHS[next - 1]}, le prochain mois favorable.` },
    ...(EN_PLUS[c.slug] ?? []),
    { q: "Quand ont lieu les prochains soldes en France ?", a: `${s.id === "hiver" ? "Soldes d’hiver" : "Soldes d’été"} : ${du(s.from, s.to)}.` },
    ...(c.bestMonths.includes(11) ? [{ q: "Quand a lieu le prochain Black Friday ?", a: `Le ${jourFr(nextBlackFriday())}. Les offres commencent souvent une semaine avant.` }] : []),
  ];
  return (<>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "France", item: `${SITE_URL}/fr/` }, { "@type": "ListItem", position: 2, name: c.name, item: `${SITE_URL}/fr/meilleur-moment-pour-acheter/${c.slug}/` }] }, { "@context": "https://schema.org", "@type": "FAQPage", inLanguage: "fr-FR", mainEntity: faq.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) }]) }} />
    <h1 className="h-ic"><Icon id={c.slug} className="ic-xl" /><span>Quand acheter {c.one} en France{" "}?</span></h1>
    <p className="cat-s"><span><small>Meilleurs mois</small> {moisDe(c.bestMonths)}</span>{fav && <em>Ce mois-ci</em>}</p>
    <p className="lead">{why}</p>
    <NavFr />
    <section id="quand" className="cat-q"><h2>Les bons moments en {y}</h2>
      <ol className="when" aria-label="Les bons moments">{p.map((w) => <li key={w.mois} className={w.on ? "now" : undefined}><Icon id={/soldes/i.test(w.titre) ? "soldes" : /black/i.test(w.titre) ? "black-friday" : /f[êe]te/i.test(w.titre) ? "cadeaux" : /nouve/i.test(w.titre) ? "nouveautes" : /rentrée/i.test(w.titre) ? "rentree" : "calendrier"} /><small>{w.mois}{w.on && ", ce mois-ci"}</small><b>{w.titre}</b><span>{w.texte}</span></li>)}</ol>
    </section>
    {PAYS === "FR" && ps.length > 0 && <section aria-labelledby="suivis"><h2 id="suivis">{cap(c.name)} suivis</h2><p className="fr-note">{fr.length ? `Prix relevés chaque jour en France chez ${fr.join(", ")}, et en Belgique comme repère de tendance.` : "Prix relevés chaque jour en Belgique, repère de tendance."} Chaque fiche indique les boutiques qui livrent la France.</p><div className="products">{ps.slice(0, MAX).map((x) => <ProductCard key={x.id} p={x} />)}</div>{ps.length > MAX && <p><a href={`/fr/produits/?q=${encodeURIComponent(sans(c.one))}`}>Voir les {ps.length} produits</a></p>}</section>}
    <h2>Comparer les prix en France</h2>
    <Marchands requete={sans(c.one)} univers={universDe(c.slug)} zone="fr-rayon" />
    <p className="fr-note">{NOTE_LIENS}</p>
    <section className="pp-faq qa-faq"><h2>Questions fréquentes</h2>{faq.map((x, i) => <details key={x.q} className="acc" open={i === 0}><summary>{x.q.replace(/ \?$/, " ?")}</summary><p>{x.a}</p></details>)}</section>
    <h2>Les mois les plus favorables</h2>
    <ol className="year">{MONTHS.map((mo, i) => { const on = c.bestMonths.includes(i + 1), now = m - 1 === i; return <li key={mo} className={`${on ? "best" : ""}${now ? " now" : ""}`}><span>{mo[0].toUpperCase() + mo.slice(1)}</span>{on && <small>favorable</small>}{now && !on && <small>ce mois-ci</small>}</li>; })}</ol>
    {autres.length > 0 && <><h2>Autres rayons</h2><div className="chips">{autres.map((x) => <a key={x.slug} href={`/fr/meilleur-moment-pour-acheter/${x.slug}/`}>{x.name}</a>)}</div></>}
    <p className="fr-note">Les bons mois viennent des baisses de prix que nous suivons chaque jour ; les dates sont celles de la France. Vous êtes en Belgique ? <a href={`/meilleur-moment-pour-acheter/${c.slug}/`}>Les prix du jour des {c.name.toLowerCase()} en Belgique</a>.</p>
  </>);
}
