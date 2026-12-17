import Facts from "@/components/Facts";
import { byCategory, merchant, rond as eur } from "@/lib/data";
import { members, type Family } from "@/lib/families";
import { LANGUE } from "@/lib/langue";
import { le } from "@/lib/soldes-silo";
import { apresBF, BF_MIN, ecartVersions, inventaire, PAIRES, plateformes, reference, versions, type Apres } from "@/lib/consoles-silo";
import type { Product } from "@/lib/data";
// Blocs du silo consoles (lib/consoles-silo) : sur la mère (facing du rayon, src/lib/facings/consoles.tsx) et sur chaque fille (src/app/quand-acheter/[slug]).
// Textes en français seulement : rien sur le site néerlandais (scripts/nl.mjs). La variante France recalcule tout avec ses magasins.
const pct = (x: number) => `${x > 0 ? "+" : x < 0 ? "−" : ""}${Math.abs(Math.round(x * 100))}\u00a0%`;
const diff = (x: number) => `${x > 0 ? "+" : x < 0 ? "−" : ""}${eur(Math.abs(x))}`;
const court = (d: string) => new Date(d).toLocaleDateString("fr-BE", { day: "numeric", month: "short", timeZone: "UTC" });
// Prix relevés d'une console sur ses 60 derniers jours, la semaine du Black Friday en fond (SVG serveur, classes de Courbe30).
const W = 640, H = 240, M = { g: 12, d: 12, h: 20, b: 44 };
function Courbe({ p, lundi, cm, an }: { p: Product; lundi: string; cm: string; an: number }) {
  const h = p.history.filter((x) => !x.a), fin = Date.parse(h.at(-1)!.d), pts = h.filter((x) => Date.parse(x.d) >= fin - 60 * 864e5); if (pts.length < 5) return null;
  const t0 = Date.parse(pts[0].d), ps = pts.map((x) => x.p), lo = Math.min(...ps) * 0.97, hi = Math.max(...ps) * 1.03, cur = pts.at(-1)!;
  const x = (d: string) => M.g + ((Date.parse(d) - t0) / Math.max(fin - t0, 864e5)) * (W - M.g - M.d), y = (v: number) => M.h + (1 - (v - lo) / Math.max(hi - lo, 1)) * (H - M.h - M.b);
  const d = pts.map((q, i) => `${i ? `H${x(q.d).toFixed(1)}V` : `M${x(q.d).toFixed(1)} `}${y(q.p).toFixed(1)}`).join(""), a = Math.max(Date.parse(lundi), t0), b = Math.min(Date.parse(cm) + 864e5, fin);
  // Le plus bas de la semaine compte seulement les jours en stock : un prix affiché sur une console épuisée ne s'achetait pas.
  const bf = b > a ? pts.filter((q) => q.d >= lundi && q.d <= cm) : [], dispo = bf.filter((q) => q.s), bas = dispo.length ? Math.min(...dispo.map((q) => q.p)) : null, epuise = bf.length > 0 && !dispo.length;
  return (<figure className="courbe30"><figcaption><b>Prix relevés chaque jour</b>&nbsp;: <a href={`/produit/${p.slug}/`}>{p.name}</a> chez {merchant(p.merchant).name}</figcaption>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Prix de ${p.name} du ${court(pts[0].d)} au ${court(cur.d)} : ${eur(cur.p)} au dernier relevé${bas !== null ? `, ${eur(bas)} pendant la semaine du Black Friday ${an}` : ""}`}>
      {b > a && <rect x={x(new Date(a).toISOString())} y={M.h} width={Math.max(x(new Date(b).toISOString()) - x(new Date(a).toISOString()), 2)} height={H - M.h - M.b} className="c30-zone" />}
      <path d={d} className="c30-prix" /><circle cx={x(cur.d)} cy={y(cur.p)} r="8" className={bas === null || cur.p <= bas ? "c30-ok" : "c30-non"} />
      <text x={M.g} y={H - 12} className="c30-t">{court(pts[0].d)}</text><text x={W - M.d} y={H - 12} textAnchor="end" className="c30-t">{court(cur.d)}</text></svg>
    <ul className="c30-leg">{bas !== null && <li>Semaine du Black Friday {an} (zone grisée)&nbsp;: <b>{eur(bas)}</b> au plus bas, en stock</li>}{epuise && <li>Semaine du Black Friday {an} (zone grisée)&nbsp;: affichée à {eur(Math.min(...bf.map((q) => q.p)))}, mais en rupture de stock</li>}<li><i className={bas === null || cur.p <= bas ? "c30-k-ok" : "c30-k-non"} aria-hidden="true" />Dernier relevé ({le(cur.d)})&nbsp;: <b>{eur(cur.p)}</b>{bas !== null && `, ${pct(cur.p / bas - 1)} par rapport à la semaine du Black Friday`}</li></ul></figure>);
}
// Tableau « semaine du Black Friday contre aujourd'hui », une ligne par modèle.
function TableBF({ l, label }: { l: Apres[]; label: string }) {
  return (<div className="qa-wrap" tabIndex={0} role="group" aria-label={label}><table className="qa-table sd-c sd-t"><thead><tr><th scope="col">Modèle</th><th scope="col">Semaine du Black Friday</th><th scope="col">Dernier relevé</th><th scope="col">Écart</th></tr></thead><tbody>
    {l.map((x) => <tr key={x.p.id}><th scope="row"><a href={`/produit/${x.p.slug}/`}>{x.p.name}</a></th><td>{eur(x.pendant)}</td><td>{eur(x.auj)}<small>{court(x.d)}</small></td><td className={x.ecart >= 0.01 ? "sd-mt" : x.ecart <= -0.01 ? "sd-ok" : undefined}>{Math.abs(x.ecart) < 0.01 ? "Même prix" : pct(x.ecart)}</td></tr>)}</tbody></table></div>);
}
const article = (one: string) => one.replace(/^(une?|des) /, "");
// Fille : console seule contre pack, écart entre versions, Black Friday mesuré, courbe d'une console suivie.
export function ConsolesFille({ f }: { f: Family }) {
  if (LANGUE !== "fr" || f.cat !== "consoles") return null;
  const v = versions(f), n = article(f.one), ecarts = (PAIRES[f.slug] ?? []).map(([a, b]) => ecartVersions(f, a, b)).filter((e) => !!e), bf = apresBF(members(f)), ref = reference(f);
  const flous = v.reduce((s, x) => s + x.flous, 0), ecartes = v.reduce((s, x) => s + x.ecartes, 0);
  if (!v.some((x) => x.seule || x.pack)) return null;
  return (<section aria-labelledby="cs-f"><h2 id="cs-f">{n} seule ou en pack&nbsp;: les prix du jour</h2>
    <div className="qa-wrap" tabIndex={0} role="group" aria-label={`${n} seule ou en pack`}><table className="qa-table sd-c sd-t"><thead><tr><th scope="col">Version</th><th scope="col">Console seule</th><th scope="col">Pack avec jeu ou contenu</th><th scope="col">Écart</th></tr></thead><tbody>
      {v.map((x) => <tr key={x.nom}><th scope="row">{x.nom}<small>{x.seules} console{x.seules > 1 ? "s" : ""} seule{x.seules > 1 ? "s" : ""}, {x.packs} pack{x.packs > 1 ? "s" : ""}</small></th>
        <td>{x.seule ? <><a href={`/produit/${x.seule.p.slug}/`}>dès {eur(x.seule.prix!)}</a><small>{x.seule.chez}</small></> : <small>Pas en stock</small>}</td>
        <td>{x.pack ? <><a href={`/produit/${x.pack.p.slug}/`}>dès {eur(x.pack.prix!)}</a><small>{x.pack.chez}</small></> : <small>{x.packs ? "Pas en stock" : "Aucun suivi"}</small>}</td>
        <td className={x.ecart !== null && x.ecart < 0 ? "sd-ok" : undefined}>{x.ecart === null ? "–" : x.ecart < 0 ? <>Pack moins cher de {eur(-x.ecart)}</> : <>Pack {diff(x.ecart)}</>}</td></tr>)}</tbody></table></div>
    <p className="muted">Meilleur prix en stock, en neuf, tous magasins suivis confondus, au dernier relevé. Chaque modèle compte une fois, quelle que soit sa couleur.{flous > 0 && ` ${flous} pack${flous > 1 ? "s" : ""} au contenu non précisé dans le titre ${flous > 1 ? "ne sont" : "n’est"} pas comparé${flous > 1 ? "s" : ""}.`}{ecartes > 0 && ` ${ecartes} offre${ecartes > 1 ? "s" : ""} en stock à plus de 1,5 fois le prix de la moins chère de sa version (prix anormalement hauts) ${ecartes > 1 ? "sont écartées" : "est écartée"}.`}</p>
    {ecarts.map((e) => <p key={e.a} className="stat">{e.a} contre {e.b}&nbsp;: {e.meme ? <>chez {e.ca}, le {le(e.d)}, les deux en stock, {eur(e.pa)} contre {eur(e.pb)}, soit <b>{diff(e.pa - e.pb)}</b>.</> : <>aucun magasin suivi n’avait les deux en stock le même jour. Aujourd’hui, la {e.a} la moins chère en stock coûte {eur(e.pa)} ({e.ca}), la {e.b} {eur(e.pb)} ({e.cb})&nbsp;: <b>{diff(e.pa - e.pb)}</b>.</>}</p>)}
    {bf.l.length > 0 && <><h3>Depuis le Black Friday {bf.an}</h3>
      <p>{bf.ok ? `Sur ${bf.l.length} modèles relevés en stock pendant la semaine du Black Friday (du ${le(bf.lundi)} au Cyber Monday ${le(bf.cm)}), ${bf.plus} coûtent plus cher au dernier relevé, ${bf.moins} moins cher et ${bf.pareil} le même prix.` : `${bf.l.length === 1 ? "Un seul modèle a été relevé" : `${bf.l.length} modèles seulement ont été relevés`} en stock pendant la semaine du Black Friday (du ${le(bf.lundi)} au Cyber Monday ${le(bf.cm)})\u00a0: trop peu pour une tendance (moins de ${BF_MIN}), voici chacun.`}</p>
      <TableBF l={bf.l} label={`${n} : Black Friday ${bf.an} et dernier relevé`} /></>}
    {ref && <Courbe p={ref} lundi={bf.lundi} cm={bf.cm} an={bf.an} />}
  </section>);
}
// Mère : chaque console et son prix du jour (seule, en pack), l'inventaire du rayon et le Black Friday mesuré sur toutes les consoles.
export function ConsolesMere() {
  if (LANGUE !== "fr") return null;
  const { fs, pc } = plateformes(), inv = inventaire(), bf = apresBF(byCategory("consoles"));
  if (!fs.length) return null;
  return (<section aria-labelledby="cs-m"><h2 id="cs-m">Chaque console, son prix aujourd’hui</h2>
    <div className="qa-wrap" tabIndex={0} role="group" aria-label="Prix du jour par console"><table className="qa-table sd-c sd-t"><thead><tr><th scope="col">Console</th><th scope="col">Console seule</th><th scope="col">En pack</th></tr></thead><tbody>
      {fs.map((x) => <tr key={x.f.slug}><th scope="row"><a href={x.href}>Quand acheter {x.f.one}</a><small>{x.seules} console{x.seules > 1 ? "s" : ""} seule{x.seules > 1 ? "s" : ""}, {x.packs} pack{x.packs > 1 ? "s" : ""}</small></th>
        <td>{x.seule ? <>dès {eur(x.seule.prix!)}<small>{x.seule.chez}</small></> : <small>Pas en stock</small>}</td><td className={x.seule && x.pack && x.pack.prix! < x.seule.prix! ? "sd-ok" : undefined}>{x.pack ? <>dès {eur(x.pack.prix!)}<small>{x.pack.chez}</small></> : <small>–</small>}</td></tr>)}
      {pc.n > 0 && <tr><th scope="row">Consoles PC portables<small>Steam Deck, ROG Ally, Legion Go, Claw&nbsp;: {pc.n} modèle{pc.n > 1 ? "s" : ""}</small></th><td>{pc.des ? <><a href={`/produit/${pc.des.p.slug}/`}>dès {eur(pc.des.prix)}</a><small>{pc.des.chez}</small></> : <small>Pas en stock</small>}</td><td><small>–</small></td></tr>}</tbody></table></div>
    <p className="muted">Meilleur prix en stock, en neuf, au dernier relevé. Le rayon compte {inv.fiches} fiches magasin pour {inv.consoles} consoles et {inv.packs} packs différents{inv.flous > 0 ? `, ${inv.flous} pack${inv.flous > 1 ? "s" : ""} au contenu non précisé` : ""} et {inv.autres} autres articles (lecteurs à distance, manettes, PC rangés ici par les magasins), qui ne comptent pas dans ces prix.</p>
    {bf.l.length > 0 && <><h3>Black Friday {bf.an}&nbsp;: les consoles ont-elles baissé&nbsp;?</h3>
      {bf.ok ? <Facts items={[{ l: "Consoles relevées pendant la semaine", v: bf.l.length }, { l: "Plus chères au dernier relevé", v: `${bf.plus} (${Math.round((bf.plus / bf.l.length) * 100)}\u00a0%)` }, { l: "Moins chères", v: `${bf.moins} (${Math.round((bf.moins / bf.l.length) * 100)}\u00a0%)` }, { l: "Au même prix", v: bf.pareil }]} />
        : <p>{bf.l.length} console{bf.l.length > 1 ? "s" : ""} seulement relevée{bf.l.length > 1 ? "s" : ""} en stock pendant la semaine du Black Friday&nbsp;: trop peu pour une tendance (moins de {BF_MIN}), voici chacune.</p>}
      <p className="muted">Plus bas prix relevé en stock du {le(bf.lundi)} au Cyber Monday {le(bf.cm)}, comparé au dernier prix relevé en stock, au moins une semaine plus tard. Seules les fiches relevées en stock pendant cette semaine comptent.</p>
      <TableBF l={bf.l} label={`Consoles : Black Friday ${bf.an} et dernier relevé`} /></>}
  </section>);
}
