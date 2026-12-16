import Icon from "@/components/Icon";
import { ldJson } from "@/lib/market";
import { prochainsSoldesFr, soldesFr } from "@/lib/france";
import { exceptionsFr } from "@/app/fr/soldes/exceptions";
import { SITE_NAME, SITE_URL } from "../../../../config/site.mjs";
import { sansMarque } from "@/lib/titres";
import { du, jourFr, NavFr, pageFr } from "../commun";

const s = prochainsSoldesFr(), y = s.from.slice(0, 4), nom = s.id === "hiver" ? "Soldes d’hiver" : "Soldes d’été", ex = exceptionsFr(s);
const court = (a: string, b: string) => { const m = (d: string) => new Date(d).toLocaleDateString("fr-FR", { month: "long", timeZone: "UTC" }), j = (d: string) => Number(d.slice(8, 10)); return m(a) === m(b) ? `${j(a)}-${j(b)} ${m(b)}` : `${j(a)} ${m(a)}-${j(b)} ${m(b)}`; };
// Titre court (60 signes environ) : les dates d'abord, sans le nom du site s'il ne tient pas.
const titre = `${nom} ${y} France : ${court(s.from, s.to)}`;
export const metadata = pageFr({ path: "/fr/soldes/", img: "fr-soldes", title: titre, absolute: sansMarque(titre, SITE_NAME), description: `${nom} ${y} en France : ${du(s.from, s.to)}. Dates nationales, départements à part, règles des soldes et produits qui baissent vraiment.` });
export default function Page() {
  const t = new Date().toISOString().slice(0, 10), open = t >= s.from, k = Math.round((Date.parse(open ? s.to : s.from) - Date.parse(t)) / 864e5) + (open ? 1 : 0), n = Number(y), suite = [...soldesFr(n), ...soldesFr(n + 1)].filter((x) => x.from >= s.from).slice(0, 4);
  const faq = [
    { q: `Quand commencent les ${nom.toLowerCase()} ${y} ?`, a: `Le ${jourFr(s.from)} à 8 heures, jusqu’au ${jourFr(s.to)} inclus, en magasin comme sur internet.` },
    { q: "Comment sont fixées les dates des soldes ?", a: "Par l’arrêté du 27 mai 2019. Les soldes d’hiver commencent le deuxième mercredi de janvier (le premier si le deuxième tombe après le 12), les soldes d’été le dernier mercredi de juin (l’avant-dernier s’il tombe après le 28). Chaque période dure quatre semaines." },
    { q: "Les dates sont-elles les mêmes partout en France ?", a: ex ? `Non. Pour les ${nom.toLowerCase()} ${y}, ${ex.l.map((x) => `${x.lieux} : à partir du ${jourFr(x.from).replace(/^1 /, "1er ")}`).join(" ; ")}.` : "Non. Quelques départements de l’Est (Meurthe-et-Moselle, Meuse, Moselle, Vosges) et d’outre-mer ont leurs propres dates, publiées chaque année par l’administration." },
    { q: "Un article soldé peut-il être un article neuf ?", a: "Non : seuls les produits proposés à la vente et payés depuis au moins un mois avant le début des soldes peuvent être soldés. Le prix barré doit être le prix le plus bas pratiqué dans les 30 jours précédents." },
    { q: "Les garanties s’appliquent-elles aux articles soldés ?", a: "Oui. La garantie légale de conformité de deux ans et la garantie des vices cachés s’appliquent comme d’habitude. Sur internet, le droit de rétractation de 14 jours reste valable." },
    { q: "Le high-tech baisse-t-il pendant les soldes ?", a: "Surtout les fins de série : téléviseurs de l’année précédente, smartphones remplacés, petit électroménager. Les nouveautés baissent peu. Comparez avec le Black Friday, souvent plus généreux en high-tech." },
  ];
  return (<>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "France", item: `${SITE_URL}/fr/` }, { "@type": "ListItem", position: 2, name: "Soldes", item: `${SITE_URL}/fr/soldes/` }] }, { "@context": "https://schema.org", "@type": "FAQPage", inLanguage: "fr-FR", mainEntity: faq.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) }]) }} />
    <h1 className="h-ic"><Icon id="soldes" className="ic-xl" /><span>{nom} {y} en France</span></h1>
    <div className="sd-top"><p className="sd-n"><b>{k}</b><span>{open ? (k === 1 ? "dernier jour des soldes" : "jours de soldes restants") : k === 1 ? "jour avant les soldes" : "jours avant les soldes"}</span></p>
      <p className="lead">{`Les ${nom.toLowerCase()} ${y} en France commencent le ${jourFr(s.from)} à 8 heures et se terminent le ${jourFr(s.to)}, partout en métropole sauf quelques départements.`}{open && ` En cours jusqu’au ${jourFr(s.to)}.`}</p></div>
    <NavFr ici="/fr/soldes/" />
    <h2>Les prochaines dates</h2>
    <ul className="dates">{suite.map((x) => <li key={x.from}><b>{x.id === "hiver" ? "Soldes d’hiver" : "Soldes d’été"} {x.from.slice(0, 4)}</b><span>{du(x.from, x.to)}</span></li>)}</ul>
    <h2>Les départements à part</h2>
    <ul className="dates">
      {ex ? ex.l.map((x) => <li key={x.lieux}><b>{x.lieux}</b><span>{nom} {y} à partir du {jourFr(x.from).replace(/^1 /, "1er ")}{x.note ? ` ; ${x.note}` : ""}.</span></li>)
        : <li><b>Est et outre-mer</b><span>Meurthe-et-Moselle, Meuse, Moselle, Vosges et plusieurs territoires d’outre-mer ont leurs propres dates, publiées chaque année.</span></li>}
    </ul>
    <p><a href="/fr/soldes/dates/">Toutes les dates des soldes {y} et des éditions suivantes</a>.</p>
    <h2>Ce qui baisse vraiment</h2>
    <p>Pendant les soldes, la mode et la maison sont les plus remisées. En high-tech et en électroménager, les vraies promos portent sur les modèles en fin de vie : <a href="/fr/meilleur-moment-pour-acheter/televiseurs/">téléviseurs</a> de l’année précédente, <a href="/fr/meilleur-moment-pour-acheter/smartphones/">smartphones</a> remplacés par un nouveau modèle, <a href="/fr/meilleur-moment-pour-acheter/aspirateurs-robots/">aspirateurs robots</a> et petit électroménager. Pour le reste, le <a href="/fr/black-friday/">Black Friday</a> est souvent plus intéressant.</p>
    <section className="pp-faq qa-faq"><h2>Questions fréquentes</h2>{faq.map((x, i) => <details key={x.q} className="acc" open={i === 0}><summary>{x.q.replace(/ \?$/, " ?")}</summary><p>{x.a}</p></details>)}</section>
    <section aria-labelledby="fr-silo"><h2 id="fr-silo">Tout sur les soldes</h2><div className="chips"><a href="/fr/soldes/dates/">Dates des soldes {y}</a><a href="/fr/black-friday/">Black Friday</a><a href="/fr/french-days/">French Days</a><a href="/fr/calendrier/">Calendrier des achats</a><a href={"/soldes/"} hrefLang="fr-BE">Soldes en Belgique</a></div></section>
    <p className="fr-note">Dates calculées selon l’arrêté du 27 mai 2019 relatif aux soldes ; vérifiez les dates des départements à part auprès de leur préfecture. Vous êtes en Belgique ? <a href="/soldes/">Les soldes belges</a>.</p>
  </>);
}
