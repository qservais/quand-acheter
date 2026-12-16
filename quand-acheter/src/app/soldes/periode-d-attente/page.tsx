import Ariane from "@/components/Ariane";
import Icon from "@/components/Icon";
import Name from "@/components/Name";
import SoldesSilo from "@/components/SoldesSilo";
import Frise from "@/components/Frise";
import { ChiffresSite } from "@/components/BlocSoldes";
import { category, eur, meta } from "@/lib/data";
import { joursJusqua } from "@/lib/events";
import { crumbs, ldJson } from "@/lib/market";
import { page as share } from "@/lib/share";
import { editions, jourLong, le, plage, saison, statsSite } from "@/lib/soldes-silo";
import { sansMarque } from "@/lib/titres";
import { SITE_NAME } from "../../../../config/site.mjs";
// Fille du silo soldes : la période d'attente (pré-soldes, art. VI.29 CDE), le mois qui précède chaque édition (lib/events, attente).
// Pendant les soldes, la page parle déjà de la période d'attente de l'édition suivante.
const t = new Date().toISOString().slice(0, 10), l = editions(3), x = t >= l[0].from ? l[1] : l[0], at = x.attente, y = x.an, sa = saison(x);
const titre = `Période d’attente des soldes ${y} : ${plage(at.from, at.to)}`;
export const metadata = share({ title: titre, absolute: sansMarque(titre, SITE_NAME), description: `Avant les soldes ${sa} ${y}, période d’attente du ${le(at.from)} au ${le(at.to)} : ce qui est interdit (vêtements, chaussures, maroquinerie) et les vraies baisses permises ailleurs.`, path: "/soldes/periode-d-attente/", img: "soldes" });
export default function Page() {
  const run = meta().lastRun?.slice(0, 10) ?? "", enCours = t >= at.from && t <= at.to, n = enCours ? joursJusqua(at.to) + 1 : joursJusqua(at.from);
  // Ce que nos relevés voient pendant ce mois : produits au moins 1 % sous leur plus bas des 30 jours précédents (lib/soldes-silo, stats30), jamais de valises (prudence, lib/soldes).
  const hautes = statsSite().top.filter((r) => r.p.category !== "valises").slice(0, 10);
  const faq = [{ q: "Qu’est-ce que la période d’attente avant les soldes ?", a: `C’est le mois qui précède les soldes. Avant les soldes ${sa} ${y}, elle va du ${jourLong(at.from)} au ${jourLong(at.to)}. Les vendeurs de vêtements, de chaussures et de maroquinerie ne peuvent alors ni annoncer de réductions ni distribuer de bons de réduction.` },
    { q: `Quand commence la période d’attente des soldes ${sa} ${y} ?`, a: `Le ${jourLong(at.from)}, un mois avant les soldes du ${jourLong(x.from)}. Elle se termine la veille des soldes, le ${jourLong(at.to)}.` },
    { q: "Les promotions sont-elles interdites pendant la période d’attente ?", a: "Seulement pour les vêtements, les chaussures et la maroquinerie. En high-tech, en électroménager ou en jouets, un magasin peut annoncer une réduction, à condition de la calculer sur le prix le plus bas des 30 jours précédents." },
    { q: "Une braderie est-elle permise pendant la période d’attente ?", a: "Oui, une braderie locale de quatre jours au plus : les commerçants qui y participent peuvent alors annoncer des réductions, même sur les vêtements." },
    { q: "Faut-il attendre les soldes pour acheter du high-tech ?", a: "Pas forcément. Le high-tech n’est pas visé par la période d’attente et les soldes y portent surtout sur les fins de série. Comparez le prix du jour avec le plus bas relevé : une vraie baisse en décembre vaut une remise de janvier." }];
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([crumbs(["Soldes", "/soldes/"], ["Période d’attente", "/soldes/periode-d-attente/"]), { "@context": "https://schema.org", "@type": "FAQPage", ...(run ? { dateModified: run } : {}), mainEntity: faq.map((q) => ({ "@type": "Question", name: q.q, acceptedAnswer: { "@type": "Answer", text: q.a } })) }]) }} />
    <Ariane l={[["Soldes", "/soldes/"], ["Période d’attente", "/soldes/periode-d-attente/"]]} />
    <h1 className="h-ic"><Icon id="soldes" className="ic-xl" /><span>Période d’attente avant les soldes {sa} {y}</span></h1>
    <div className="sd-top"><p className="sd-n"><b>{n}</b><span>{enCours ? (n === 1 ? "dernier jour d’attente" : "jours d’attente restants") : n === 1 ? "jour avant l’attente" : "jours avant l’attente"}</span></p>
      <p className="lead">{`La période d’attente ${enCours ? "est en cours" : "aura lieu"} du ${jourLong(at.from)} au ${jourLong(at.to)}. Les soldes ${sa} ${y} commencent le lendemain, le ${jourLong(x.from)}.`}</p></div>
    <Frise etapes={[{ nom: "Période d’attente", from: at.from, to: at.to, ton: "attente" }, { nom: `Soldes ${sa} ${y}`, from: x.from, to: x.to, ton: "soldes" }]} label={`Période d’attente puis soldes ${sa} ${y}, à l’échelle des jours.`} />
    <div className="g-sum"><h2>L’essentiel</h2><ul>
      <li><b>Interdit</b>{" "}: annoncer une réduction ou distribuer des bons de réduction sur les vêtements, les chaussures et la maroquinerie.</li>
      <li><b>Permis</b>{" "}: les promotions sur le high-tech, l’électroménager et le reste, calculées sur le prix le plus bas des 30 jours précédents.</li>
      <li><b>Exception</b>{" "}: les braderies locales, quatre jours au plus.</li>
      <li><b>Les dates</b>{" "}: un mois avant chaque édition, du 3 décembre au 2 janvier et du 1er au 30 juin (un jour plus tôt quand les soldes commencent la veille). <a href="/soldes/dates/">Toutes les dates</a>.</li></ul></div>
    <h2>Les prochaines périodes d’attente</h2>
    <ul className="dates">{l.filter((e) => e.attente.to >= t).map((e) => <li key={e.from}><b>Avant les {e.name.toLowerCase()} {e.an}</b><span>du {le(e.attente.from)} au {le(e.attente.to)}</span></li>)}</ul>
    <h2>Ce que la règle vise, et ce qu’elle ne vise pas</h2>
    <p>La période d’attente protège les soldes de la mode&nbsp;: pendant ce mois, un vendeur de vêtements, de chaussures ou de maroquinerie ne peut pas faire croire à des prix cassés avant l’heure. Elle ne concerne pas les autres produits. Un téléviseur, un smartphone ou un aspirateur peut donc baisser vraiment en décembre ou en juin, et le prix barré doit alors rester honnête&nbsp;: le plus bas pratiqué dans les 30 jours précédents.</p>
    <h2>Ce que nos relevés voient en ce moment</h2><p className="stat">Prix du <time dateTime={run}>{le(run)}</time>, comparés au plus bas des 30 jours précédents de chaque produit.</p>
    <ChiffresSite />
    {hautes.length > 0 && <div className="qa-wrap" tabIndex={0} role="group" aria-label="Baisses du moment"><table className="qa-table sd-t"><thead><tr><th scope="col">Produit</th><th scope="col">Aujourd’hui</th><th scope="col">Plus bas des 30 jours</th></tr></thead><tbody>
      {hautes.map((r) => <tr key={r.p.id}><th scope="row"><a href={`/produit/${r.p.slug}/`}><Name name={r.p.name} /></a><small>{category(r.p.category)?.name}</small></th><td><b>{eur(r.prix)}</b><small>−{Math.round(r.off * 100)} %</small></td><td>{eur(r.bas)}<small>depuis le {le(r.depuis)}</small></td></tr>)}</tbody></table></div>}
    <div className="chips"><a href="/soldes/vraies-promos/">Vraie ou fausse promo ?</a><a href="/baisses/">Les baisses du jour</a><a href="/guides/acheter-decembre-ou-attendre-soldes/">Acheter maintenant ou attendre ?</a></div>
    <section className="pp-faq qa-faq"><h2>Questions fréquentes</h2>{faq.map((q, i) => <details key={q.q} className="acc" open={i === 0}><summary>{q.q.replace(/ \?/g, " ?")}</summary><p>{q.a}</p></details>)}</section>
    <SoldesSilo ici="/soldes/periode-d-attente/" />
    <section className="sources"><h2>Source</h2><ul role="list"><li><a href="https://economie.fgov.be/fr/themes/ventes/formes-de-vente/ventes-en-soldes" rel="noopener">SPF Économie : ventes en soldes</a></li></ul></section></>);
}
