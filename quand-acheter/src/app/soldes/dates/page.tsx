import Ariane from "@/components/Ariane";
import Icon from "@/components/Icon";
import SoldesSilo from "@/components/SoldesSilo";
import Frise from "@/components/Frise";
import { meta } from "@/lib/data";
import { joursJusqua, nextSales, sales } from "@/lib/events";
import { crumbs, ldJson } from "@/lib/market";
import { page as share } from "@/lib/share";
import { soldesFr } from "@/lib/soldes-fr";
import { editions, jourLong, le, plage } from "@/lib/soldes-silo";
import { tenir } from "@/lib/reponse-prix";
import { sansMarque } from "@/lib/titres";
import { SITE_NAME } from "../../../../config/site.mjs";
// Fille du silo soldes : les dates, calculées pour chaque édition (lib/events), jamais écrites à la main.
// Cible : « calendrier des soldes », « prochaines soldes », « soldes d’été <année> », « soldes <année+1> », « fin des soldes », règle de calcul.
// La mère /soldes/ porte l'édition en cours ou à venir (« soldes d’hiver 2027 Belgique », « soldes janvier 2027 », « quand commencent les soldes ») : jusqu'au 22/12/2026,
// le titre, la description et le premier paragraphe d'ici redonnaient ses dates et les deux pages sortaient sur les mêmes recherches. Cette page est le calendrier
// des périodes suivantes : titre, description, H1 et premier paragraphe partent de l'édition d'après (suite), celle de la mère n'a plus qu'une phrase et un lien.
const s = nextSales(), y = s.from.slice(0, 4), suite = editions(3).slice(1), [p1, p2] = suite;
// « du 1er au 31 juillet », « du 30 juin au 31 juillet ».
const du = (x: { from: string; to: string }) => `du ${plage(x.from, x.to).replace("-", " au ")}`;
// « été 2027 et 2028 » (été 2027, hiver et été 2028) ; quand la suivante est un hiver : « 2028 et 2029 ».
const portee = `${p1.hiver ? "" : "été "}${p1.an} et ${Number(p1.an) + 1}`, titre = `Calendrier des soldes en Belgique : ${portee}`;
export const metadata = share({ title: titre, absolute: sansMarque(titre, SITE_NAME), description: tenir([`${p1.name} ${p1.an} en Belgique : ${du(p1)}.`, `${p2.name} ${p2.an} : ${du(p2)}.`, "Période d’attente, règle légale et dates en France."]), path: "/soldes/dates/", img: "soldes" });
const MOIS = new Intl.DateTimeFormat("fr-BE", { month: "long", timeZone: "UTC" });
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
    <h1 className="h-ic"><Icon id="soldes" className="ic-xl" /><span>Calendrier des soldes en Belgique{"\u00a0"}: {portee}</span></h1>
    {/* Le compte à rebours et les dates de l'édition en cours sont sur la mère /soldes/ : ici, les périodes suivantes d'abord, puis une phrase et un lien vers elle. */}
    <p className="lead">{`Les prochaines périodes de soldes en Belgique : les ${p1.name.toLowerCase()} ${p1.an}, du ${jourLong(p1.from)} au ${jourLong(p1.to)}${veille(p1)}, puis les ${p2.name.toLowerCase()} ${p2.an}, du ${jourLong(p2.from)} au ${jourLong(p2.to)}${veille(p2)}.`} {open ? "En ce moment" : "Avant cela"}{"\u00a0"}: les <a href="/soldes/">soldes de {MOIS.format(new Date(s.to))} {y}</a>, {du(s)}{!open && t >= at.from && `, après la période d’attente en cours jusqu’au ${le(at.to)}`}.</p>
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
