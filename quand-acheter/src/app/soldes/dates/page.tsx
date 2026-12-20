import Ariane from "@/components/Ariane";
import Icon from "@/components/Icon";
import SoldesSilo from "@/components/SoldesSilo";
import Frise from "@/components/Frise";
import { meta } from "@/lib/data";
import { joursJusqua, nextSales, sales } from "@/lib/events";
import { crumbs, ldJson } from "@/lib/market";
import { page as share } from "@/lib/share";
import { soldesFr } from "@/lib/soldes-fr";
import { editions, jourLong, le, plage, saison } from "@/lib/soldes-silo";
import { sansMarque } from "@/lib/titres";
import { SITE_NAME } from "../../../../config/site.mjs";
// Fille du silo soldes : les dates, calculées pour chaque édition (lib/events), jamais écrites à la main.
// Cible : « calendrier des soldes <année> et <année+1> », « fin des soldes », « prochaines soldes », « soldes <année+1> », règle de calcul.
// La mère /soldes/ garde « soldes d’hiver <année> Belgique » et la question « quand commencent les soldes <année> » : pas de doublon ici.
const s = nextSales(), y = s.from.slice(0, 4), sa = saison(s);
const y2 = Number(y) + 1, titre = `Calendrier des soldes ${y} et ${y2} en Belgique : début et fin`;
export const metadata = share({ title: titre, absolute: sansMarque(titre, SITE_NAME), description: `Début et fin des soldes en Belgique : ${s.name.toLowerCase()} ${y} jusqu’au ${le(s.to)}, puis les éditions ${y} et ${y2}, la règle de calcul et les dates en France.`, path: "/soldes/dates/", img: "soldes" });
export default function Page() {
  const run = meta().lastRun?.slice(0, 10) ?? "", t = new Date().toISOString().slice(0, 10), open = t >= s.from, n = open ? joursJusqua(s.to) + 1 : joursJusqua(s.from);
  const l = editions(4), at = l[0].attente, h = l.find((x) => x.hiver)!, hy = Number(h.an), h2 = sales(hy + 1)[0], e = l.find((x) => !x.hiver)!;
  // France : l'édition de la même saison et de la même année (lib/soldes-fr, arrêté du 27 mai 2019).
  const fr = (x: { from: string }) => soldesFr(Number(x.from.slice(0, 4)))[x.from.slice(5, 7) === "01" ? 0 : 1];
  const veille = (x: { from: string; veille: boolean }) => x.veille ? ` (le ${le(new Date(Date.parse(x.from) + 864e5).toISOString().slice(0, 10))} tombe un dimanche)` : "";
  const faq = [{ q: "Comment sont fixées les dates des soldes en Belgique ?", a: "Par la loi (Code de droit économique) : du 3 au 31 janvier et du 1er au 31 juillet. Si le premier jour tombe un dimanche, les soldes commencent la veille, le 2 janvier ou le 30 juin." },
    { q: `Quand auront lieu les soldes d’hiver en ${hy + 1} ?`, a: `Du ${jourLong(h2.from)} au ${jourLong(h2.to)}, selon la règle légale : du 3 au 31 janvier, à partir du 2 si le 3 est un dimanche.` },
    { q: "C’est quand, les soldes ?", a: `En Belgique, deux fois par an : en janvier et en juillet. ${open ? `Les ${s.name.toLowerCase()} ${y} sont en cours jusqu’au ${jourLong(s.to)}.` : `Les prochains, les ${s.name.toLowerCase()} ${y}, ont lieu du ${jourLong(s.from)} au ${jourLong(s.to)}.`} Les ${e.name.toLowerCase()} ${e.an} suivent, du ${le(e.from)} au ${le(e.to)}.` },
    { q: "Quand se terminent les soldes ?", a: `Le 31 janvier en hiver, le 31 juillet en été. ${open ? `Cette fois, le ${jourLong(s.to)} : encore ${n} jour${n > 1 ? "s" : ""}.` : `Pour les ${s.name.toLowerCase()} ${y}, le ${jourLong(s.to)}.`} Après cette date, un magasin ne peut plus parler de soldes, mais il peut encore faire des promotions.` },
    { q: `Quand commencent les soldes d’été ${e.an} ?`, a: `Le ${jourLong(e.from)}${veille(e)}, jusqu’au ${jourLong(e.to)}.` },
    { q: "Les soldes en ligne suivent-ils les mêmes dates ?", a: "Oui. Les dates légales s’appliquent à tous les vendeurs qui s’adressent aux consommateurs belges, en magasin comme sur internet." }];
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([crumbs(["Soldes", "/soldes/"], ["Calendrier des soldes", "/soldes/dates/"]), { "@context": "https://schema.org", "@type": "FAQPage", ...(run ? { dateModified: run } : {}), mainEntity: faq.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) }]) }} />
    <Ariane l={[["Soldes", "/soldes/"], ["Calendrier des soldes", "/soldes/dates/"]]} />
    <h1 className="h-ic"><Icon id="soldes" className="ic-xl" /><span>Calendrier des soldes {y} et {y2} en Belgique</span></h1>
    <div className="sd-top"><p className="sd-n"><b>{n}</b><span>{open ? (n === 1 ? "dernier jour des soldes" : "jours de soldes restants") : n === 1 ? "jour avant les soldes" : "jours avant les soldes"}</span></p>
      <p className="lead">{`Les ${s.name.toLowerCase()} ${y} commencent le ${jourLong(s.from)} et se terminent le ${jourLong(s.to)}.`}{l[0].veille && ` Un jour plus tôt que d’habitude : le ${le(new Date(Date.parse(s.from) + 864e5).toISOString().slice(0, 10))} tombe un dimanche.`}{!open && t >= at.from && ` La période d’attente est en cours jusqu’au ${le(at.to)}.`}</p></div>
    <Frise etapes={[{ nom: "Période d’attente", from: at.from, to: at.to, ton: "attente" }, { nom: `${s.name} ${y}`, from: s.from, to: s.to, ton: "soldes" }]} reperes={[{ d: fr(l[0]).from, nom: "Début en France" }]} label={`Période d’attente et ${s.name.toLowerCase()} ${y} en Belgique, à l’échelle des jours.`} />
    <div className="g-sum"><h2>L’essentiel</h2><ul>
      <li><b>{s.name} {y}</b>{" "}: du {jourLong(s.from)} au {jourLong(s.to)} inclus.</li>
      <li><b>Période d’attente</b>{" "}: du {le(at.from)} au {le(at.to)}, pas d’annonce de réduction sur les vêtements, les chaussures et la maroquinerie. <a href="/soldes/periode-d-attente/">Ce qui est permis</a>.</li>
      <li><b>{e.name} {e.an}</b>{" "}: du {jourLong(e.from)} au {jourLong(e.to)}.</li></ul></div>
    <h2>Les quatre prochaines éditions</h2>
    <div className="qa-wrap" tabIndex={0} role="group" aria-label="Prochaines soldes en Belgique"><table className="qa-table sd-c sd-t qa-et"><thead><tr><th scope="col">Édition</th><th scope="col">Soldes</th><th scope="col">Période d’attente</th></tr></thead><tbody>
      {l.map((x) => <tr key={x.from}><th scope="row">{x.name} {x.an}</th><td data-l="Soldes">du {le(x.from)}<small>au {le(x.to)}</small></td><td data-l="Période d’attente">du {le(x.attente.from)}<small>au {le(x.attente.to)}</small></td></tr>)}</tbody></table></div>
    <h2>La règle légale</h2>
    <p>En Belgique, les dates des soldes sont fixées par la loi (Code de droit économique, article VI.25)&nbsp;: les soldes d’hiver vont du 3 au 31 janvier, les soldes d’été du 1er au 31 juillet. Quand le premier jour tombe un dimanche, les soldes commencent la veille&nbsp;: le 2 janvier ou le 30 juin. Ces dates valent pour tous les magasins et pour la vente en ligne aux consommateurs belges.</p>
    <p>Le mois qui précède est la <a href="/soldes/periode-d-attente/">période d’attente</a>&nbsp;: les vendeurs de vêtements, de chaussures et de maroquinerie ne peuvent pas y annoncer de réductions. Pendant les soldes, le prix « avant » affiché doit être le plus bas des 30 jours précédents&nbsp;: <a href="/guides/vraie-promo/">comment repérer une fausse promo</a>.</p>
    <h2>Belgique et France</h2><p className="stat">Mêmes saisons, autres règles. En France, les dates sont calculées selon l’arrêté du 27 mai 2019.</p>
    <div className="qa-wrap" tabIndex={0} role="group" aria-label="Soldes en Belgique et en France"><table className="qa-table sd-c sd-t qa-et"><thead><tr><th scope="col">Édition</th><th scope="col">Belgique</th><th scope="col">France</th></tr></thead><tbody>
      {l.slice(0, 2).map((x) => { const f = fr(x); return <tr key={x.from}><th scope="row">{x.name} {x.an}</th><td data-l="Belgique">du {le(x.from)}<small>au {le(x.to)}</small></td><td data-l="France">du {le(f.from)}<small>au {le(f.to)}</small></td></tr>; })}
      <tr><th scope="row">Début</th><td data-l="Belgique">3 janvier, 1er juillet<small>la veille si c’est un dimanche</small></td><td data-l="France">un mercredi à 8 h<small>janvier et fin juin</small></td></tr>
      <tr><th scope="row">Durée</th><td data-l="Belgique">un mois<small>jusqu’au 31</small></td><td data-l="France">quatre semaines<small>dates à part dans quelques départements</small></td></tr></tbody></table></div>
    <p><a href="/fr/soldes/dates/">Toutes les dates des soldes en France</a>.</p>
    <section className="pp-faq qa-faq"><h2>Questions fréquentes</h2>{faq.map((x, i) => <details key={x.q} className="acc" open={i === 0}><summary>{x.q.replace(/ \?/g, " ?")}</summary><p>{x.a}</p></details>)}</section>
    <SoldesSilo ici="/soldes/dates/" />
    <section className="sources"><h2>Source</h2><ul role="list"><li><a href="https://economie.fgov.be/fr/themes/ventes/formes-de-vente/ventes-en-soldes" rel="noopener">SPF Économie : ventes en soldes</a></li></ul></section></>);
}
