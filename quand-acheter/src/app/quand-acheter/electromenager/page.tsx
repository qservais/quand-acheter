import Ariane from "@/components/Ariane";
import { indexee } from "@/lib/indexee";
import Facts from "@/components/Facts";
import Icon from "@/components/Icon";
import { Generations } from "@/components/SiloElectro";
import "@/components/silo-electro.css";
import { meta, MONTHS, rond } from "@/lib/data";
import { anAchat } from "@/lib/events";
import { members } from "@/lib/families";
import { crumbs, date, itemList, ldJson } from "@/lib/market";
import { coherent, page as share } from "@/lib/share";
import { basPart, bfElectro, generationsRayon, HUB, hubOk, marques, modeles, mois, moisCommun, rayonsElectro, rayonsRecents } from "@/lib/silo-electro";
import { fenetreCourte, le } from "@/lib/soldes-silo";
import { sansMarque } from "@/lib/titres";
import { fine } from "@/lib/typo";
import { SITE_NAME } from "../../../../config/site.mjs";
// Page d'entrée du silo électroménager (lib/silo-electro) : les rayons les mieux suivis, leurs mères et leurs filles, et ce que nos relevés en disent.
// Site belge en français seulement (scripts/nl.mjs PAS_NL, scripts/france.mjs BELGES_SEULES). Hors index et hors plan du site avec moins de 3 rayons suivis.
const COURT = new Intl.DateTimeFormat("fr-BE", { month: "short", timeZone: "UTC" });
const p100 = (x: number) => `${Math.round(x * 100)} %`;
export function generateMetadata() {
  const r = rayonsElectro(), n = r.reduce((s, x) => s + x.n, 0), t = `Quand acheter son électroménager en ${anAchat()} ? Bons mois et prix du jour`, mc = moisCommun();
  return coherent({ ...share({ title: t, absolute: sansMarque(t, SITE_NAME), path: HUB, img: "quand-acheter",
    description: `${r.map((x) => x.c.name.toLowerCase()).join(", ").replace(/, ([^,]+)$/, " et $1").replace(/^./, (x) => x.toUpperCase())} : ${n} modèles suivis chaque jour en Belgique.${mc ? ` Repère habituel, pas encore mesuré : ${MONTHS[mc[0] - 1]} dans ${mc[1]} rayons sur ${r.length}.` : ""} Prix par marque et écart entre générations.` }), robots: { index: hubOk(), follow: true } });
}
export default function Page() {
  const r = rayonsElectro(), recents = rayonsRecents(), n = r.reduce((s, x) => s + x.n, 0), fiches = r.reduce((s, x) => s + x.fiches, 0), mc = moisCommun(), m = new Date().getUTCMonth() + 1;
  const run = meta().lastRun?.slice(0, 10) ?? "", gens = r.flatMap((x) => generationsRayon(x.c.slug)), bf = bfElectro(anAchat() - 1), bas = r.toSorted((a, b) => basPart(b.s) - basPart(a.s))[0];
  const depuis = r.map((x) => x.s.depuis).filter(Boolean).sort().at(-1) ?? "", ref = depuis && run && fenetreCourte(depuis, run) ? `leur plus bas relevé depuis le ${le(depuis)}` : "leur plus bas des 30 jours précédents";
  const ecart = gens.toSorted((a, b) => Math.abs(b.ecart) - Math.abs(a.ecart))[0];
  const faq = [
    ...(mc ? [{ q: "Quel est le meilleur mois pour acheter de l’électroménager ?", a: `${MONTHS[mc[0] - 1][0].toUpperCase() + MONTHS[mc[0] - 1].slice(1)}, d’après les repères habituels du commerce, pas encore mesurés par nos relevés : c’est un mois favorable dans ${mc[1] === r.length ? `les ${r.length}` : `${mc[1]} des ${r.length}`} rayons d’électroménager dont nous suivons le plus de prix (${r.filter((x) => x.c.bestMonths.includes(mc[0])).map((x) => x.c.name.toLowerCase()).join(", ")}). Chaque rayon a ses propres mois : ${r.map((x) => `${x.c.name.toLowerCase()}, ${mois(x.c.bestMonths)}`).join(" ; ")}.` }] : []),
    ...(bas && basPart(bas.s) > 0 ? [{ q: "Quel électroménager est au plus bas en ce moment ?", a: `Au ${le(run)}, ce sont les ${bas.c.name.toLowerCase()} : ${bas.s.sous + bas.s.apresBaisse} des ${bas.s.n} modèles suivis depuis au moins 14 jours sont au niveau de ${ref} ou dessous (${p100(basPart(bas.s))}). ${r.filter((x) => x !== bas).map((x) => `${x.c.name} : ${x.s.sous + x.s.apresBaisse} sur ${x.s.n}`).join(" ; ")}.` }] : []),
    ...(ecart ? [{ q: "L’ancienne génération d’un appareil est-elle moins chère ?", a: `Au ${le(run)}, la plus ancienne génération en stock est moins chère que la plus récente dans ${gens.filter((x) => x.ecart > 0).length} des ${gens.length} gammes que nous suivons par génération. La plus grande différence : ${ecart.l}, ${ecart.gens.map((g) => `${g.nom} dès ${rond(g.des)}`).join(", ")}, soit ${ecart.ecart >= 0 ? "+" : "−"}${p100(Math.abs(ecart.ecart))} entre la plus ancienne et la plus récente. Comparez toujours à équipement égal.` }] : []),
  ];
  const ld = [crumbs(["Quand acheter", "/quand-acheter/"], ["Électroménager", HUB]), itemList("Quand acheter son électroménager", [...r.map((x): [string, string] => [`Quand acheter ${x.c.one} ?`, `/meilleur-moment-pour-acheter/${x.c.slug}/`]), ...r.flatMap((x) => x.filles.map((f): [string, string] => [`Quand acheter ${f.one} ?`, `/quand-acheter/${f.slug}/`]))]),
    ...(faq.length ? [{ "@context": "https://schema.org", "@type": "FAQPage", ...(run ? { dateModified: run } : {}), mainEntity: faq.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) }] : [])];
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld) }} />
    <Ariane l={[["Quand acheter", "/quand-acheter/"], ["Électroménager", HUB]]} />
    <h1 className="h-ic"><Icon id="quand" className="ic-xl" /><span>Quand acheter son électroménager{"\u00a0"}?</span></h1>
    <p className="lead">{fine(`Nous relevons chaque jour le prix de ${fiches.toLocaleString("fr-BE")} modèles dans ${r.length} rayons d’électroménager ; ${n} sont suivis depuis au moins 14 jours, assez pour comparer leur prix du jour à ${ref}.${mc ? ` Les bons mois sont des repères habituels, pas encore mesurés par nos relevés ; celui qui revient le plus souvent : ${MONTHS[mc[0] - 1]}.` : ""}`)}</p>
    <Facts items={[{ l: "Rayons suivis", v: r.length }, { l: "Modèles suivis 14 jours ou plus", v: n }, ...(bas ? [{ l: "Au plus bas aujourd’hui", v: `${r.reduce((s, x) => s + x.s.sous + x.s.apresBaisse, 0)} modèles` }] : []), ...(run ? [{ l: "Prix du", v: <time dateTime={run}>{date(run)}</time> }] : [])]} />
    <h2>Les bons mois habituels, rayon par rayon</h2>
    <div className="se-calw" tabIndex={0} role="group" aria-label="Mois favorables par rayon"><table className="se-cal"><thead><tr><th scope="col">Rayon</th>{MONTHS.map((x, i) => <th key={x} scope="col" abbr={x}>{COURT.format(new Date(Date.UTC(2000, i, 1)))}</th>)}<th scope="col">Au plus bas</th></tr></thead><tbody>
      {r.map((x) => <tr key={x.c.slug}><th scope="row"><a href={`/meilleur-moment-pour-acheter/${x.c.slug}/`}>{x.c.name}</a></th>{MONTHS.map((y, i) => <td key={y} className={[x.c.bestMonths.includes(i + 1) ? "on" : "", m === i + 1 ? "now" : ""].filter(Boolean).join(" ") || undefined}>{x.c.bestMonths.includes(i + 1) ? <><span aria-hidden="true">●</span><span className="sr">favorable</span></> : ""}</td>)}
        <td>{x.soldes ? <a href={`/soldes/${x.c.slug}/`}>{x.s.sous + x.s.apresBaisse}/{x.s.n}</a> : `${x.s.sous + x.s.apresBaisse}/${x.s.n}`}</td></tr>)}</tbody></table></div>
    <p className="muted">● mois favorables : repère habituel du rayon, pas encore mesuré par nos relevés ; cadre : ce mois-ci. Seuls les prix sont relevés. « Au plus bas » : modèles suivis depuis 14 jours dont le prix du jour est à {ref} ou dessous (lien : les soldes du rayon).</p>
    {r.map((x) => { const mq = marques(x.c.slug).slice(0, 5);
      return <section key={x.c.slug} className="se-rz" aria-labelledby={`se-${x.c.slug}`}><h2 id={`se-${x.c.slug}`}><a href={`/meilleur-moment-pour-acheter/${x.c.slug}/`}>Quand acheter {x.c.one}{"\u00a0"}?</a></h2>
        <p>{x.fiches} modèles relevés, {x.n} depuis 14 jours ou plus. Bons mois (repère habituel, non mesuré) : {mois(x.c.bestMonths)}.{mq.length > 0 && ` Marques les plus suivies : ${mq.map((y) => `${y.nom} (${y.n}, médiane ${rond(y.med)})`).join(", ")}.`}</p>
        {x.filles.some(indexee) && <div className="chips">{x.filles.filter(indexee).map((f) => <a key={f.slug} href={`/quand-acheter/${f.slug}/`}>Quand acheter {f.one} <small>{modeles(members(f))}</small></a>)}</div>}</section>; })}
    {gens.length > 0 && <><h2>Ancienne ou nouvelle génération : l’écart du jour</h2><Generations l={gens} /></>}
    {bf.ok && <><h2>Black Friday {bf.an} sur ces rayons</h2><Facts items={[{ l: "Modèles mesurés", v: bf.n }, { l: "Moins chers que leur plus bas des 3 mois précédents", v: `${bf.moins} (${p100(bf.moins / bf.n)})` }]} /><p className="all"><a href="/black-friday/">Le Black Friday et ses magasins</a></p></>}
    {recents.length > 0 && <><h2>Gros électroménager : relevés trop récents</h2><p>{fine("Ces rayons sont relevés chaque jour depuis trop peu de temps pour comparer un prix à son historique. Leurs pages donnent déjà le prix du jour, par gabarit.")}</p>
      <div className="chips">{recents.map((x) => <a key={x.c.slug} href={`/meilleur-moment-pour-acheter/${x.c.slug}/`}>Quand acheter {x.c.one} <small>{x.fiches} modèles{x.depuis ? `, depuis le ${le(x.depuis)}` : ""}</small></a>)}</div></>}
    {faq.length > 0 && <section className="pp-faq qa-faq"><h2>Questions fréquentes</h2>{faq.map((x, i) => <details key={x.q} className="acc" open={i === 0}><summary>{fine(x.q)}</summary><p>{fine(x.a)}</p></details>)}</section>}
    <h2>Voir aussi</h2><div className="chips"><a href="/quand-acheter/">Quand acheter quoi ?</a><a href="/soldes/">Soldes</a><a href="/cuisine/">Cuisine</a></div>
  </>);
}
