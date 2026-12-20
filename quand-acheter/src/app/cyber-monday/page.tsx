import Ariane from "@/components/Ariane";
import ProductCard from "@/components/ProductCard";
import Gaps from "@/components/Gaps";
import { gapList } from "@/lib/collections";
import { deals } from "@/lib/deals";
import { eur, meta, navCategories } from "@/lib/data";
import { nextCyber } from "@/lib/events";
import { crumbs, date, ldJson } from "@/lib/market";
import { page as share } from "@/lib/share";
import { SITE_URL } from "../../../config/site.mjs";
const day = nextCyber(), year = day.slice(0, 4);
export const metadata = share({ title: `Cyber Monday ${year} en Belgique : les vraies promos`, description: `Cyber Monday, le ${date(day)} : ${deals.length.toLocaleString("fr-BE")} produits au plus bas prix connu, vérifiés sur leur historique, et les écarts entre magasins.`, path: "/cyber-monday/", img: "cyber-monday" });
export default function Page() { const run = meta().lastRun?.slice(0, 10) ?? "", g = gapList(12);
  const faq = [{ q: `Quand a lieu le Cyber Monday ${year} ?`, a: `Le ${date(day)}, le lundi qui suit le Black Friday.` }, { q: "Comment savoir si une promo est vraie ?", a: "Comparez le prix affiché avec son historique : une vraie promo passe sous les prix déjà pratiqués, pas seulement sous un prix barré." }, { q: "Les prix remontent-ils ensuite ?", a: "Souvent dans les jours qui suivent, puis les soldes d’hiver belges prennent le relais début janvier." }];
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([crumbs([`Cyber Monday ${year}`]), { "@context": "https://schema.org", "@type": "ItemList", name: `Cyber Monday ${year}`, itemListElement: deals.slice(0, 30).map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.p.name, url: `${SITE_URL}/produit/${x.p.slug}/` })) }, { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) }]) }} />
    <Ariane l={[[`Cyber Monday ${year}`, "/cyber-monday/"]]} />
    <h1>Cyber Monday {year}</h1><p className="lead">{date(day)}. {deals.length.toLocaleString("fr-BE")} produits en stock au plus bas prix connu en Belgique.</p><p className="stat">Prix du <time dateTime={run}>{date(run)}</time>.</p>
    <section><h2>Les plus fortes baisses</h2><div className="products">{deals.slice(0, 24).map((x) => <div key={x.p.id} className="deal"><ProductCard p={x.p} /><p><b>−{Math.round(x.d.off * 100)} %</b> par rapport à son prix habituel, {eur(x.d.median)}</p></div>)}</div><p className="all"><a className="btn" href="/baisses/">Les {deals.length} vraies promos</a></p></section>
    {g.length > 0 && <section><h2>Moins cher ailleurs</h2><Gaps list={g} /><p className="all"><a className="btn" href="/moins-cher/">Tous les écarts</a></p></section>}
    <section className="pp-faq qa-faq"><h2>Questions fréquentes</h2>{faq.map((x, i) => <details key={x.q} className="acc" open={i === 0}><summary>{x.q.replace(/ \?/g, " ?")}</summary><p>{x.a}</p></details>)}</section>
    <h2>Par rayon</h2><div className="chips">{navCategories.map((c) => <a key={c.slug} href={`/meilleur-moment-pour-acheter/${c.slug}/`}>{c.name}</a>)}<a href="/black-friday/">Black Friday</a><a href="/idees-cadeaux/">Idées cadeaux</a><a href="/soldes/">Soldes</a></div></>); }
