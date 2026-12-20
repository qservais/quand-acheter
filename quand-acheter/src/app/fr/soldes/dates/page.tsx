import Icon from "@/components/Icon";
import Frise from "@/components/Frise";
import { ldJson } from "@/lib/market";
import { prochainsSoldesFr, soldesFr } from "@/lib/france";
import { exceptionsFr } from "@/app/fr/soldes/exceptions";
import { SITE_NAME, SITE_URL } from "../../../../../config/site.mjs";
import { sansMarque } from "@/lib/titres";
import { cap, du, jourFr, NavFr, pageFr } from "../../commun";
// Fille du silo soldes France : les dates calculées (lib/soldes-fr, arrêté du 27 mai 2019) et, quand elles sont publiées pour l'édition affichée, les dates à part (EXCEPTIONS_FR).
const s = prochainsSoldesFr(), y = s.from.slice(0, 4), nom = (id: string) => id === "hiver" ? "Soldes d’hiver" : "Soldes d’été", sa = s.id === "hiver" ? "d’hiver" : "d’été";
const jour = (d: string) => `${new Date(d).toLocaleDateString("fr-FR", { weekday: "long", timeZone: "UTC" })} ${jourFr(d).replace(/^1 /, "1er ")}`;
const court = (a: string, b: string) => { const m = (d: string) => new Date(d).toLocaleDateString("fr-FR", { month: "long", timeZone: "UTC" }), j = (d: string) => Number(d.slice(8, 10)) === 1 ? "1er" : String(Number(d.slice(8, 10))); return m(a) === m(b) ? `${j(a)}-${j(b)} ${m(b)}` : `${j(a)} ${m(a)}-${j(b)} ${m(b)}`; };
// Cible : « calendrier des soldes <année> et <année+1> », « fin des soldes », règle de calcul, dates à part ; la mère /fr/soldes/ garde « soldes d’hiver <année> ».
const y2 = Number(y) + 1, titre = `Calendrier des soldes ${y} et ${y2} en France : début et fin`;
export const metadata = pageFr({ path: "/fr/soldes/dates/", img: "fr-soldes", title: titre, absolute: sansMarque(titre, SITE_NAME), description: `Début et fin des soldes en France : soldes ${sa} ${y} ${du(s.from, s.to)}, les éditions ${y} et ${y2}, la règle de calcul et les départements à part.` });
export default function Page() {
  const t = new Date().toISOString().slice(0, 10), open = t >= s.from, k = Math.round((Date.parse(open ? s.to : s.from) - Date.parse(t)) / 864e5) + (open ? 1 : 0), n = Number(y);
  // Frise : trois semaines avant les soldes, puis les soldes (le repère « Aujourd’hui » n’apparaît que dans cette fenêtre).
  const debut = new Date(Date.parse(s.from) - 21 * 864e5).toISOString().slice(0, 10), ecart = (d: string) => Math.round((Date.parse(d) - Date.parse(s.from)) / 864e5);
  const suite = [...soldesFr(n), ...soldesFr(n + 1), ...soldesFr(n + 2)].filter((x) => x.to >= s.from).slice(0, 4), ex = exceptionsFr(s);
  const h = suite.find((x) => x.id === "hiver")!, hy = Number(h.from.slice(0, 4)), h2 = soldesFr(hy + 1)[0], e = suite.find((x) => x.id === "ete")!;
  const faq = [
    { q: `Quand se terminent les soldes ${sa} ${y} ?`, a: `Le ${jour(s.to)} au soir : les soldes durent quatre semaines. Après cette date, un commerçant ne peut plus parler de soldes, mais il peut encore faire des promotions.` },
    { q: `Quand auront lieu les soldes d’hiver ${hy + 1} ?`, a: `${cap(du(h2.from, h2.to))}, d’après la règle de l’arrêté du 27 mai 2019. Les dates officielles sont confirmées chaque année par l’administration.` },
    { q: `Quand ont lieu les soldes d’été ${e.from.slice(0, 4)} ?`, a: `${cap(du(e.from, e.to))}, à partir de 8 heures le premier jour.` },
    { q: "Les dates sont-elles les mêmes partout en France ?", a: ex ? `Non. Pour les ${nom(s.id).toLowerCase()} ${y}, ${ex.l.length} territoires ont leurs propres dates, publiées par l’administration : ${ex.l.map((x) => x.lieux).join(", ")}.` : "Presque. Quelques départements de l’Est et d’outre-mer ont leurs propres dates, fixées et publiées chaque année par l’administration." },
    { q: "Comment sont calculées les dates des soldes ?", a: "Les soldes d’hiver commencent le deuxième mercredi de janvier à 8 heures, le premier si le deuxième tombe après le 12. Les soldes d’été commencent le dernier mercredi de juin, l’avant-dernier s’il tombe après le 28. Chaque période dure quatre semaines." }];
  return (<>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "France", item: `${SITE_URL}/fr/` }, { "@type": "ListItem", position: 2, name: "Soldes", item: `${SITE_URL}/fr/soldes/` }, { "@type": "ListItem", position: 3, name: "Calendrier des soldes", item: `${SITE_URL}/fr/soldes/dates/` }] }, { "@context": "https://schema.org", "@type": "FAQPage", inLanguage: "fr-FR", mainEntity: faq.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) }]) }} />
    <nav className="pp-crumb" aria-label="Fil d’Ariane"><a href="/fr/">France</a><span aria-hidden="true">/</span><a href="/fr/soldes/">Soldes</a><span aria-hidden="true">/</span><a href="/fr/soldes/dates/">Calendrier des soldes</a></nav>
    <h1 className="h-ic"><Icon id="soldes" className="ic-xl" /><span>Calendrier des soldes {y} et {y2} en France</span></h1>
    <div className="sd-top"><p className="sd-n"><b>{k}</b><span>{open ? (k === 1 ? "dernier jour des soldes" : "jours de soldes restants") : k === 1 ? "jour avant les soldes" : "jours avant les soldes"}</span></p>
      <p className="lead">{`Les soldes ${sa} ${y} commencent le ${jour(s.from)} à 8 heures et se terminent le ${jour(s.to)}, en magasin comme sur internet.`}{open && ` En cours jusqu’au ${jour(s.to)}.`}</p></div>
    <Frise etapes={[{ nom: "Avant les soldes", from: debut, to: new Date(Date.parse(s.from) - 864e5).toISOString().slice(0, 10), ton: "neutre" }, { nom: `${nom(s.id)} ${y}`, from: s.from, to: s.to, ton: "soldes" }]} reperes={(ex?.l ?? []).map((x) => ({ d: x.from, nom: x.lieux.split(",")[0].replace(/ et .*/, "") }))} label={`${nom(s.id)} ${y} en France, à l’échelle des jours${ex ? ", avec les débuts décalés publiés pour cette édition" : ""}.`} />
    <NavFr ici="/fr/soldes/" />
    <h2>Les quatre prochaines éditions</h2>
    <ul className="dates">{suite.map((x) => <li key={x.from}><b>{nom(x.id)} {x.from.slice(0, 4)}</b><span>{du(x.from, x.to)}</span></li>)}</ul>
    <h2>La règle de calcul</h2>
    <p>L’arrêté du 27 mai 2019 fixe les soldes à deux périodes de quatre semaines. Les soldes d’hiver commencent le deuxième mercredi de janvier à 8 heures, ou le premier si le deuxième tombe après le 12. Les soldes d’été commencent le dernier mercredi de juin, ou l’avant-dernier s’il tombe après le 28. Les ventes en ligne suivent les mêmes dates, où que soit le siège du vendeur.</p>
    <h2>Les dates à part</h2>
    {ex ? <><p className="stat">{nom(s.id)} {y} : dates de début publiées par l’administration.</p>
      <div className="qa-wrap" tabIndex={0} role="group" aria-label="Dates à part"><table className="qa-table sd-c sd-t qa-et"><thead><tr><th scope="col">Territoire</th><th scope="col">Début</th><th scope="col">Par rapport à la date nationale</th></tr></thead><tbody>
        {ex.l.map((x) => { const e = ecart(x.from); return <tr key={x.lieux}><th scope="row">{x.lieux}{x.note && <small>{x.note}</small>}</th><td data-l="Début">{jour(x.from)}</td><td data-l="Par rapport à la date nationale" className={e < 0 ? "sd-ok" : "sd-mt"}>{e < 0 ? `${-e} jour${e < -1 ? "s" : ""} plus tôt` : `${e} jours plus tard`}</td></tr>; })}</tbody></table></div>
      <p className="fr-note">Source : <a href={ex.source} rel="noopener">service-public.gouv.fr</a>, mis à jour le {jourFr(ex.maj)}.</p></>
      : <p>Quelques départements de l’Est et d’outre-mer ont leurs propres dates, fixées par arrêté et publiées chaque année avant les soldes. Vérifiez auprès de la préfecture de votre département.</p>}
    <section className="pp-faq qa-faq"><h2>Questions fréquentes</h2>{faq.map((x, i) => <details key={x.q} className="acc" open={i === 0}><summary>{x.q.replace(/ \?$/, " ?")}</summary><p>{x.a}</p></details>)}</section>
    <section aria-labelledby="fr-silo"><h2 id="fr-silo">Tout sur les soldes</h2><div className="chips"><a href="/fr/soldes/">{nom(s.id)} {y} en France</a><a href="/fr/soldes/dates/" aria-current="page">Calendrier des soldes {y} et {y2}</a><a href="/fr/black-friday/">Black Friday</a><a href="/fr/calendrier/">Calendrier des achats</a></div></section>
    <p className="fr-note">Dates calculées selon l’arrêté du 27 mai 2019 relatif aux soldes. Vous êtes en Belgique ? <a href="/soldes/dates/">Les dates des soldes belges</a>.</p>
  </>);
}
