import Icon from "@/components/Icon";
import { allProducts, groups, MONTHS, stale } from "@/lib/data";
import { ldJson } from "@/lib/market";
import { frenchDays, prochainsSoldesFr } from "@/lib/france";
import { nextBlackFriday } from "@/lib/events";
import { SITE_URL } from "../../../config/site.mjs";
import { PAYS } from "@/lib/pays";
import { releveFr } from "@/lib/fiche-pays";
import { rayons, nomFr, du, jourFr, NavFr, pageFr, quandCourt, rendezVous } from "./commun";

const annee = () => { const d = new Date(); return d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear(); };
export const metadata = pageFr({ path: "/fr/", img: "fr-accueil", title: `Quand acheter en France ? Calendrier ${annee()} des soldes et des promos`, description: `Soldes d’hiver et d’été, French Days, Black Friday : les dates ${annee()} en France et le meilleur moment pour acheter une TV, un smartphone, un lave-linge ou un aspirateur.` });
export default function Page() {
  const m = new Date().getMonth() + 1, r = rendezVous(), s = prochainsSoldesFr(), y = annee(), fd = frenchDays(y), bf = nextBlackFriday();
  const ce = rayons().filter((c) => c.bestMonths.includes(m)), vifs = allProducts().filter((p) => !stale(p)), fr = vifs.filter(releveFr).length, suivis = vifs.length - fr;
  const faq = [
    { q: "Quand ont lieu les prochains soldes en France ?", a: `${s.id === "hiver" ? "Soldes d’hiver" : "Soldes d’été"} : ${du(s.from, s.to)}, partout en métropole sauf quelques départements (voir notre page soldes).` },
    { q: `Quand sont les French Days ${y} ?`, a: fd.estime ? `Les dates ne sont pas encore annoncées. Comme chaque année, la première édition devrait se tenir fin avril, vers le ${jourFr(fd.printemps[0])}, et la seconde en septembre.` : `Au printemps ${du(fd.printemps[0], fd.printemps[1])}.` },
    { q: "Quand a lieu le prochain Black Friday ?", a: `Le ${jourFr(bf)}, le lendemain de Thanksgiving. Les offres commencent souvent une semaine avant et se prolongent jusqu’au Cyber Monday.` },
    { q: "Quel est le mois le moins cher pour acheter du high-tech ?", a: "Novembre, avec le Black Friday, puis janvier avec les soldes d’hiver. Pour un téléviseur, mars et avril sont aussi favorables : les nouvelles gammes font baisser celles de l’année précédente." },
  ];
  return (<>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Accueil", item: `${SITE_URL}/` }, { "@type": "ListItem", position: 2, name: "France", item: `${SITE_URL}/fr/` }] }, { "@context": "https://schema.org", "@type": "FAQPage", inLanguage: "fr-FR", mainEntity: faq.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) }]) }} />
    <h1 className="h-ic"><Icon id="calendrier" className="ic-xl" /><span>Quand acheter en France{" "}?</span></h1>
    <p className="lead">Soldes, French Days, Black Friday : les dates {y} en France, et le meilleur moment pour acheter chaque produit, tiré des baisses de prix que nous suivons chaque jour.</p>
    <NavFr ici="/fr/" />
    <h2>Les prochains rendez-vous</h2>
    <ol className="fr-rdv">{r.slice(0, 8).map((x, i) => <li key={x.id} className={i === 0 && x.from <= new Date().toISOString().slice(0, 10) ? "now" : undefined}><div><b>{x.nom}</b><small>{quandCourt(x)}{x.estime && " (estimation)"}</small></div><span>{x.texte}{x.lien && <> <a href={x.lien}>En savoir plus</a></>}</span></li>)}</ol>
    {ce.length > 0 && <><h2>C’est le moment d’acheter, en {MONTHS[m - 1]}</h2><div className="chips">{ce.map((c) => <a key={c.slug} href={`/fr/meilleur-moment-pour-acheter/${c.slug}/`}>{c.name}</a>)}</div></>}
    <h2>Le meilleur moment, rayon par rayon</h2>
    {groups.map((g) => { const l = g.list.filter((c) => rayons().some((x) => x.slug === c.slug)).map(nomFr); return l.length ? <section key={g.name}><h3>{g.name}</h3><div className="chips">{l.map((c) => <a key={c.slug} href={`/fr/meilleur-moment-pour-acheter/${c.slug}/`}>{c.name}</a>)}</div></section> : null; })}
    <section className="pp-faq qa-faq"><h2>Questions fréquentes</h2>{faq.map((x, i) => <details key={x.q} className="acc" open={i === 0}><summary>{x.q.replace(/ \?$/, " ?")}</summary><p>{x.a}</p></details>)}</section>
    <h2>D’où viennent ces conseils</h2>
    <p className="fr-note">QuandAcheter relève chaque jour le prix de {suivis.toLocaleString("fr-FR")} produits chez des marchands belges{fr > 0 && <> et de {fr.toLocaleString("fr-FR")} produits chez des boutiques françaises</>} et garde leur historique. Les marques, les lancements et les grandes vagues de promotions sont les mêmes des deux côtés de la frontière : les bons mois que nous mesurons valent aussi en France. Les dates de soldes et de fêtes, elles, changent : cette section donne celles de la France. {PAYS === "FR" ? <>Chaque produit a sa <a href="/fr/produits/">fiche France</a> : les offres des boutiques qui livrent la France, les boutiques françaises où le chercher, et l’historique des prix relevé en Belgique comme repère. Vous êtes en Belgique ? <a href="/">quandacheter.com</a>.</> : <>Les prix suivis en Belgique restent sur <a href="/">quandacheter.com</a>.</>}</p>
  </>);
}
