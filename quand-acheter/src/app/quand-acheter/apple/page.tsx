import type { Metadata } from "next";
import Ariane from "@/components/Ariane";
import Facts from "@/components/Facts";
import CycleAnnee from "@/components/CycleAnnee";
import QuandSilo from "@/components/QuandSilo";
import { page as share } from "@/lib/share";
import { crumbs, ldJson } from "@/lib/market";
import { eur, meta, MONTHS } from "@/lib/data";
import { verdictMois } from "@/lib/verdict-mois";
import { HUB, hub, rumeurs, RYTHME, LIGNES_HUB } from "@/lib/apple";
import { REPERE } from "@/components/BlocSilos";
import { indexee } from "@/lib/indexee";
// « Quand acheter un produit Apple ? » : hub du silo Apple (docs/seo/2026-12-17-silos-quand-acheter.md). Une ligne par gamme suivie : verdict du mois, prix du jour,
// génération la plus récente vue dans nos relevés. Les rumeurs (config/apple-cycle.mjs) à part, libellées. Site belge en français seulement (scripts/nl.mjs, scripts/france.mjs).
const JOUR = new Intl.DateTimeFormat("fr-BE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const le = (d: string) => d ? JOUR.format(new Date(d)).replace(/^1 /, "1er ") : "";
const nb = (t: string) => t.replace(/ ([?!:;])/g, "\u00a0$1");
export function generateMetadata(): Metadata {
  const l = hub(), n = l.reduce((s, x) => s + x.stock, 0);
  return share({ title: "Quand acheter un produit Apple ? iPhone, Mac, iPad", description: `Le meilleur moment pour acheter un iPhone, un MacBook, un iMac ou un iPad en Belgique : calendrier des sorties d’Apple, ${n} fiches en stock relevées chaque jour, prix du jour par gamme.`, path: HUB, img: "quand-acheter" });
}
export default function Page() {
  const l = hub(), jour = meta().lastRun?.slice(0, 10) ?? "", r = rumeurs(LIGNES_HUB);
  const faq = [
    { q: "Quel est le meilleur moment pour acheter un produit Apple ?", a: "Juste après l’arrivée d’une nouvelle génération, sur celle d’avant, puis pendant la rentrée et le Black Friday. Les nouveaux iPhone arrivent en septembre ; les Mac et les iPad, surtout au printemps et à l’automne. Le tableau donne, gamme par gamme, le verdict du mois et le prix du jour." },
    { q: "Quand Apple sort-il ses nouveaux produits ?", a: `Apple n’annonce pas son calendrier à l’avance. Son rythme habituel : ${RYTHME.map((x) => `${x.nom.toLowerCase()} : ${x.texte}`).join(" ; ")}.` },
  ];
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([crumbs(["Quand acheter", "/quand-acheter/"], ["Apple"]), { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) }]) }} />
    <Ariane l={[["Quand acheter", "/quand-acheter/"]]} /><h1>Quand acheter un produit Apple{"\u00a0"}?</h1>
    <p className="lead">En règle générale ({REPERE}) : pour un iPhone, l’automne, après la présentation de septembre ; pour un Mac ou un iPad, visez la génération d’avant dès l’arrivée d’une nouvelle puce, ou la rentrée et novembre. Ci-dessous, le prix du jour de chaque gamme, relevé le {le(jour)}.</p>
    <Facts items={[{ l: "Gammes suivies", v: l.length }, { l: "Fiches en stock", v: l.reduce((s, x) => s + x.stock, 0) }, { l: "Prix du", v: <time dateTime={jour}>{le(jour)}</time> }]} />
    <CycleAnnee phases={RYTHME.map((x) => ({ ...x, vente: x.nom === "Septembre" }))} reperes={[...l.filter((x) => x.derniere).map((x) => ({ texte: `${x.nom} : ${x.derniere!.nom} vu depuis le ${le(x.derniere!.depuis)}` })), ...r.map((x) => ({ texte: `Rumeur : ${x.texte}`, rumeur: true }))]} label="Mois habituels des annonces d’Apple (rythme général) ; repères : premières fiches de chaque génération dans nos relevés." />
    <h2>Gamme par gamme</h2>
    {/* Prix d'entrée : dans les générations suivies seulement (lib/apple, suivies). Lien seulement vers les pages ouvertes aux moteurs (lib/families, ouverture). */}
    <div className="qa-wrap" tabIndex={0} role="group" aria-label="Gammes Apple"><table className="qa-table sd-t qa-et"><thead><tr><th scope="col">Gamme</th><th scope="col">Ce mois-ci</th><th scope="col">Prix du jour</th><th scope="col">Génération la plus récente</th></tr></thead><tbody>
      {l.map((x) => { const v = verdictMois(x.f.months); return <tr key={x.f.slug}><th scope="row">{indexee(x.f) ? <a href={`/quand-acheter/${x.f.slug}/`}>{x.nom}</a> : x.nom}<small>{x.rythme}</small></th><td data-l="Ce mois-ci">{v ? <span>{v.texte}</span> : "–"}<small>mois habituellement favorables : {x.f.months.toSorted((a, b) => a - b).map((n) => MONTHS[n - 1]).join(", ")} ({REPERE})</small></td>
        <td data-l="Prix du jour">{x.des != null ? <>dès <b>{eur(x.des)}</b></> : "indisponible"}<small>{x.gens.join(", ")} : {x.stock} en stock{x.ok ? "" : `, relevés depuis le ${le(x.releves)}`}</small></td><td data-l="Génération la plus récente">{x.derniere ? <>{x.derniere.nom}{x.derniere.des != null && <> dès {eur(x.derniere.des)}</>}<small>vu sur le site depuis le {le(x.derniere.depuis)}</small></> : "–"}</td></tr>; })}</tbody></table></div>
    {r.length > 0 && <><h2>Ce qui est attendu</h2><div className="rum" role="note">{r.map((x) => <p key={x.texte}><em>Rumeur, non confirmé par Apple</em> ({x.quand}){" "}: {x.texte} <small>Source{" "}: {x.source}, noté le {le(x.saisie)}.</small></p>)}</div></>}
    {/* Le choix du modèle n'est pas le sujet de ce site : renvoi vers Hello Cupertino, même éditeur, dit tel quel. */}
    <h2>Quel modèle choisir</h2><p>Ce site suit les prix, pas le choix du modèle. Pour ça, voyez les guides de Hello Cupertino, notre site consacré à Apple{"\u00a0"}: <a href="https://hellocupertino.tech/fr/guides-achat/quel-iphone-choisir/">quel iPhone choisir</a>, <a href="https://hellocupertino.tech/fr/guides-achat/quel-ipad-choisir/">quel iPad choisir</a>, <a href="https://hellocupertino.tech/fr/guides-achat/quel-mac-choisir/">quel Mac choisir</a> et <a href="https://hellocupertino.tech/fr/guides-achat/quelle-apple-watch-choisir/">quelle Apple Watch choisir</a>.</p>
    <section className="pp-faq qa-faq"><h2>Questions fréquentes</h2>{faq.map((x, i) => <details key={x.q} className="acc" open={i === 0}><summary>{nb(x.q)}</summary><p>{x.a}</p></details>)}</section>
    <QuandSilo silo="apple" ici={HUB} />
  </>);
}
