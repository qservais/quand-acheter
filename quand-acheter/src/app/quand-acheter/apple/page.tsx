import type { Metadata } from "next";
import Ariane from "@/components/Ariane";
import CycleAnnee from "@/components/CycleAnnee";
import QuandSilo from "@/components/QuandSilo";
import { page as share } from "@/lib/share";
import { crumbs, ldJson, set } from "@/lib/market";
import { eur, meta } from "@/lib/data";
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
    { q: "Quel est le meilleur moment pour acheter un produit Apple ?", a: "Juste après l’arrivée d’une nouvelle génération, sur celle d’avant, puis pendant la rentrée et le Black Friday. Les nouveaux iPhone arrivent en septembre ; les Mac et les iPad, surtout au printemps et à l’automne. Chaque gamme a ci-dessus son prix du jour et son prochain mois favorable." },
    { q: "Quand Apple sort-il ses nouveaux produits ?", a: `Apple n’annonce pas son calendrier à l’avance. Son rythme habituel : ${RYTHME.map((x) => `${x.nom.toLowerCase()} : ${x.texte}`).join(" ; ")}.` },
  ];
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([crumbs(["Quand acheter", "/quand-acheter/"], ["Apple"]), { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) }]) }} />
    <Ariane l={[["Quand acheter", "/quand-acheter/"]]} /><h1>Quand acheter un produit Apple{"\u00a0"}?</h1>
    <p className="lead ap-l">iPhone{"\u00a0"}: l’automne, après la présentation de septembre. Mac et iPad{"\u00a0"}: la génération d’avant dès l’arrivée d’une nouvelle puce, ou la rentrée et novembre. <small>({REPERE})</small></p>
    <p className="stat">{l.length} gammes, {l.reduce((s, x) => s + x.stock, 0)} fiches en stock, prix du <time dateTime={jour}>{le(jour)}</time>.</p>
    {/* Une carte par gamme : le prix d'entrée du jour d'abord, puis le prochain mois favorable et la génération la plus récente. Le tableau d'avant serrait la gamme
        dans une colonne d'un mot par ligne sur ordinateur (contre-audit du 31/12/2026). Prix d'entrée : dans les générations suivies seulement (lib/apple, suivies).
        Lien seulement vers les pages ouvertes aux moteurs (lib/families, ouverture). */}
    <h2 className="sr">Gamme par gamme</h2>
    <ul role="list" className="ap-g">{l.map((x) => { const v = verdictMois(x.f.months), lien = indexee(x.f) ? `/quand-acheter/${x.f.slug}/` : null; return <li key={x.f.slug} className="ap-c">
      <span className="ap-i">{x.photo && <img src={x.photo} srcSet={set(x.photo)} sizes="120px" alt="" width={120} height={120} loading="lazy" decoding="async" />}</span>
      <div className="ap-t"><h3>{lien ? <a href={lien}>{x.nom}</a> : x.nom}</h3>
        <p className="ap-p">{x.des != null ? <>dès <strong>{eur(x.des)}</strong></> : <strong className="ap-0">Indisponible</strong>}</p>
        <small>{x.gens.join(", ")}{"\u00a0"}: {x.stock} en stock{x.ok ? "" : `, relevés depuis le ${le(x.releves)}`}</small></div>
      <dl className="ap-d">{v && <div><dt>Saison</dt><dd>{v.texte.replace(/^Prochain mois habituellement favorable : /, "Prochain mois favorable\u00a0: ")}</dd></div>}
        {x.derniere && <div><dt>Dernière génération</dt><dd>{x.derniere.nom}{x.derniere.des != null && <>, dès {eur(x.derniere.des)}</>}<small>vue depuis le {le(x.derniere.depuis)}</small></dd></div>}
        {x.rythme && <div><dt>Rythme d’Apple</dt><dd>{x.rythme}</dd></div>}</dl>
      {lien && <a className="ap-b" href={lien} aria-label={`Voir les prix ${x.nom}`}>Voir les prix <span aria-hidden="true">→</span></a>}</li>; })}</ul>
    <h2>Le rythme d’Apple dans l’année</h2>
    <CycleAnnee phases={RYTHME.map((x) => ({ ...x, vente: x.nom === "Septembre" }))} label="Mois habituels des annonces d’Apple : rythme général, pas un calendrier officiel." />
    {r.length > 0 && <><h2>Ce qui est attendu</h2><p className="stat">Rumeurs, non confirmées par Apple.</p><ul role="list" className="ap-r">{r.map((x) => <li key={x.texte}><b>{x.quand}</b><span>{x.texte}<small>Source{"\u00a0"}: {x.source}, noté le {le(x.saisie)}.</small></span></li>)}</ul></>}
    {/* Le choix du modèle n'est pas le sujet de ce site : renvoi vers Hello Cupertino, même éditeur, dit tel quel. */}
    <h2>Quel modèle choisir</h2><p>Ce site suit les prix, pas le choix du modèle. Pour ça, voyez les guides de Hello Cupertino, notre site consacré à Apple{"\u00a0"}: <a href="https://hellocupertino.tech/fr/guides-achat/quel-iphone-choisir/">quel iPhone choisir</a>, <a href="https://hellocupertino.tech/fr/guides-achat/quel-ipad-choisir/">quel iPad choisir</a>, <a href="https://hellocupertino.tech/fr/guides-achat/quel-mac-choisir/">quel Mac choisir</a> et <a href="https://hellocupertino.tech/fr/guides-achat/quelle-apple-watch-choisir/">quelle Apple Watch choisir</a>.</p>
    <section className="pp-faq qa-faq"><h2>Questions fréquentes</h2>{faq.map((x, i) => <details key={x.q} className="acc" open={i === 0}><summary>{nb(x.q)}</summary><p>{x.a}</p></details>)}</section>
    <QuandSilo silo="apple" ici={HUB} />
  </>);
}
