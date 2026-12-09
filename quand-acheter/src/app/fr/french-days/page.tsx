import Icon from "@/components/Icon";
import { ldJson } from "@/lib/market";
import { frenchDays } from "@/lib/france";
import { SITE_URL } from "../../../../config/site.mjs";
import { du, jourFr, Marchands, NavFr, NOTE_LIENS, pageFr } from "../commun";

// Prochaine édition : celle du printemps tant qu'elle n'est pas passée, sinon celle de l'année suivante.
const auj = new Date().toISOString().slice(0, 10), y0 = new Date().getUTCFullYear(), a = frenchDays(y0), y = a.printemps[1] >= auj ? y0 : y0 + 1, fd = frenchDays(y), passe = frenchDays(y - 1);
export const metadata = pageFr({ path: "/fr/french-days/", img: "fr-french-days", title: `French Days ${y} : dates du printemps et de la rentrée`, description: `French Days ${y} : ${fd.estime ? `dates attendues fin avril, vers le ${jourFr(fd.printemps[0])}, puis en septembre` : du(fd.printemps[0], fd.printemps[1])}. Ce qui baisse vraiment et comment repérer une fausse promo.` });
export default function Page() {
  const faq = [
    { q: `Quand ont lieu les French Days ${y} ?`, a: fd.estime ? `Les marchands n’ont pas encore annoncé les dates. La première édition se tient chaque année fin avril ou début mai (en ${y - 1} : ${du(passe.printemps[0], passe.printemps[1])}), la seconde en septembre${passe.automne ? ` (en ${y - 1} : ${du(passe.automne[0], passe.automne[1])})` : ""}.` : `Au printemps ${du(fd.printemps[0], fd.printemps[1])}.` },
    { q: "Qu’est-ce que les French Days ?", a: "Une semaine de promotions lancée en 2018 par de grands sites français (Cdiscount, Fnac, Darty, Rue du Commerce, Boulanger…), pour répondre au Prime Day d’Amazon. Il y a deux éditions par an." },
    { q: "Les réductions des French Days sont-elles vraies ?", a: "Pas toujours. Depuis 2022, le prix barré doit être le plus bas prix pratiqué dans les 30 jours précédents : comparez-le avec ce prix-là, pas avec un prix conseillé. Les plus fortes remises portent sur les modèles en fin de vie." },
    { q: "Vaut-il mieux attendre le Black Friday ?", a: "En high-tech, le Black Friday reste en général plus généreux. Les French Days sont intéressants pour les téléviseurs de l’année précédente (au printemps) et pour l’informatique (à la rentrée)." },
  ];
  return (<>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "France", item: `${SITE_URL}/fr/` }, { "@type": "ListItem", position: 2, name: "French Days", item: `${SITE_URL}/fr/french-days/` }] }, { "@context": "https://schema.org", "@type": "FAQPage", inLanguage: "fr-FR", mainEntity: faq.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) }]) }} />
    <h1 className="h-ic"><Icon id="calendrier" className="ic-xl" /><span>French Days {y}</span></h1>
    <p className="lead">{fd.estime ? `Dates pas encore annoncées : la première édition est attendue fin avril, vers le ${jourFr(fd.printemps[0])}, la seconde en septembre.` : `Au printemps ${du(fd.printemps[0], fd.printemps[1])}.`}</p>
    <NavFr ici="/fr/french-days/" />
    <h2>Les éditions</h2>
    <ul className="dates">
      <li><b>Printemps {y}</b><span>{fd.estime ? `vers le ${jourFr(fd.printemps[0])} (estimation)` : du(fd.printemps[0], fd.printemps[1])}</span></li>
      <li><b>Rentrée {y}</b><span>{fd.automne ? du(fd.automne[0], fd.automne[1]) : "en septembre (dates annoncées pendant l’été)"}</span></li>
      <li><b>Printemps {y - 1}</b><span>{du(passe.printemps[0], passe.printemps[1])}</span></li>
      {passe.automne && <li><b>Rentrée {y - 1}</b><span>{du(passe.automne[0], passe.automne[1])}</span></li>}
    </ul>
    <h2>Ce qui vaut le coup</h2>
    <p>Au printemps, les <a href="/fr/meilleur-moment-pour-acheter/televiseurs/">téléviseurs</a> de l’année précédente baissent avant l’arrivée des nouvelles gammes. À la rentrée, ce sont les <a href="/fr/meilleur-moment-pour-acheter/ordinateurs-portables/">ordinateurs portables</a> et les <a href="/fr/meilleur-moment-pour-acheter/tablettes/">tablettes</a>, avec les offres étudiantes. Les nouveautés, elles, baissent rarement.</p>
    <h2>Les sites participants</h2>
    <Marchands univers="tech" zone="fr-french-days" />
    <p className="fr-note">{NOTE_LIENS}</p>
    <section className="pp-faq qa-faq"><h2>Questions fréquentes</h2>{faq.map((x, i) => <details key={x.q} className="acc" open={i === 0}><summary>{x.q.replace(/ \?$/, " ?")}</summary><p>{x.a}</p></details>)}</section>
  </>);
}
