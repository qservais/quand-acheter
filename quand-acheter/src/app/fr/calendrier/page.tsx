import Icon from "@/components/Icon";
import { MONTHS } from "@/lib/data";
import { ldJson } from "@/lib/market";
import { SITE_URL } from "../../../../config/site.mjs";
import { rayons, NavFr, pageFr, quandCourt, rendezVous } from "../commun";

export const metadata = pageFr({ path: "/fr/calendrier/", img: "calendrier", title: "Calendrier des achats en France : quel mois acheter quoi ?", description: "Mois par mois, les meilleurs moments pour acheter TV, smartphones, ordinateurs, consoles et électroménager en France, avec les dates des soldes, des French Days et du Black Friday." });
export default function Page() {
  const now = new Date().getMonth(), r = rendezVous();
  // Le prochain rendez-vous de chaque mois, sur les douze mois à venir.
  const ev = (i: number) => r.filter((x) => Number(x.from.slice(5, 7)) === i + 1).filter((x, k, l) => l.findIndex((y) => y.nom === x.nom) === k).slice(0, 3);
  return (<>
    {/* Fil d’Ariane en données structurées, comme /fr/black-friday/. */}
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "France", item: `${SITE_URL}/fr/` }, { "@type": "ListItem", position: 2, name: "Calendrier", item: `${SITE_URL}/fr/calendrier/` }] }) }} />
    <h1 className="h-ic"><Icon id="calendrier" className="ic-xl" /><span>Quel mois acheter quoi, en France{" "}?</span></h1>
    <p className="lead">Les mois où les prix baissent, rayon par rayon, avec les dates françaises des soldes et des grandes promotions.</p>
    <NavFr ici="/fr/calendrier/" />
    <ol className="months">{MONTHS.map((m, i) => { const cats = rayons().filter((c) => c.bestMonths.includes(i + 1)), e = ev(i); return (
      <li key={m} className={`${i === now ? "now" : ""}${cats.length ? "" : " quiet"}`}>
        <h2>{m[0].toUpperCase() + m.slice(1)}{i === now && <small>ce mois-ci</small>}</h2>
        <p>{e.map((x) => `${x.nom} (${quandCourt(x)})`).join(", ")}</p>
        {cats.length ? <div className="chips">{cats.map((c) => <a key={c.slug} href={`/fr/meilleur-moment-pour-acheter/${c.slug}/`}>{c.name}</a>)}</div> : <p>Pas de période favorable.</p>}
      </li>); })}</ol>
  </>);
}
