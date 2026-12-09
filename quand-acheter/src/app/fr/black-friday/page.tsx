import Icon from "@/components/Icon";
import { ldJson } from "@/lib/market";
import { cyberMonday, nextBlackFriday } from "@/lib/events";
import { SITE_URL } from "../../../../config/site.mjs";
import { rayons, jourFr, Marchands, NavFr, NOTE_LIENS, pageFr } from "../commun";

const bf = nextBlackFriday(), y = bf.slice(0, 4), cm = cyberMonday(Number(y));
export const metadata = pageFr({ path: "/fr/black-friday/", img: "fr-black-friday", title: `Black Friday ${y} en France : date, Cyber Monday et vraies promos`, description: `Black Friday ${y} : le ${jourFr(bf)}, Cyber Monday le ${jourFr(cm)}. Ce qui baisse vraiment, la règle du prix barré sur 30 jours et les rayons à surveiller.` });
export default function Page() {
  const nov = rayons().filter((c) => c.bestMonths.includes(11));
  const faq = [
    { q: `Quelle est la date du Black Friday ${y} ?`, a: `Le vendredi ${jourFr(bf)}, le lendemain de Thanksgiving. Beaucoup de sites français lancent leurs offres dès le lundi précédent, et les prolongent jusqu’au Cyber Monday, le ${jourFr(cm)}.` },
    { q: "Comment savoir si une promotion est vraie ?", a: "En France, le prix barré doit être le prix le plus bas pratiqué par le vendeur dans les 30 jours précédant la réduction (article L112-1-1 du Code de la consommation, depuis 2022). Une remise calculée sur un « prix conseillé » ne dit rien du vrai rabais." },
    { q: "Qu’est-ce qui baisse le plus au Black Friday ?", a: "Le high-tech : téléviseurs, écouteurs, consoles en pack, aspirateurs robots, montres connectées. Les produits Apple baissent peu, sauf chez les revendeurs." },
    { q: "Black Friday ou soldes d’hiver ?", a: "Pour le high-tech, le Black Friday est en général plus généreux. Les soldes d’hiver, dès début janvier, conviennent mieux aux modèles de fin de série et à l’électroménager." },
  ];
  return (<>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "France", item: `${SITE_URL}/fr/` }, { "@type": "ListItem", position: 2, name: "Black Friday", item: `${SITE_URL}/fr/black-friday/` }] }, { "@context": "https://schema.org", "@type": "FAQPage", inLanguage: "fr-FR", mainEntity: faq.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) }]) }} />
    <h1 className="h-ic"><Icon id="black-friday" className="ic-xl" /><span>Black Friday {y} en France</span></h1>
    <p className="lead">Le {jourFr(bf)}, puis le Cyber Monday le {jourFr(cm)}. Les offres commencent souvent une semaine avant.</p>
    <NavFr ici="/fr/black-friday/" />
    <h2>La règle du prix barré</h2>
    <p>Depuis mai 2022, un vendeur qui annonce une réduction doit afficher comme prix de référence le prix le plus bas qu’il a pratiqué dans les 30 jours précédents. Une hausse juste avant le Black Friday ne peut donc plus gonfler la remise affichée. Gardez une capture du prix début novembre : c’est votre meilleur repère.</p>
    {nov.length > 0 && <><h2>Les rayons où novembre est le meilleur mois</h2><div className="chips">{nov.map((c) => <a key={c.slug} href={`/fr/meilleur-moment-pour-acheter/${c.slug}/`}>{c.name}</a>)}</div></>}
    <h2>Les grands sites français</h2>
    <Marchands univers="tech" zone="fr-black-friday" />
    <p className="fr-note">{NOTE_LIENS}</p>
    <section className="pp-faq qa-faq"><h2>Questions fréquentes</h2>{faq.map((x, i) => <details key={x.q} className="acc" open={i === 0}><summary>{x.q.replace(/ \?$/, " ?")}</summary><p>{x.a}</p></details>)}</section>
  </>);
}
