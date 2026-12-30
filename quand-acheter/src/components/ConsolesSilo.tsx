import AxePrix from "@/components/AxePrix";
import Facts from "@/components/Facts";
import Legende from "@/components/Legende";
import { indexee } from "@/lib/indexee";
import { byCategory, merchant, rond as eur } from "@/lib/data";
import { members, type Family } from "@/lib/families";
import { LANGUE } from "@/lib/langue";
import { le } from "@/lib/soldes-silo";
import { apresBF, BF_MIN, ecartVersions, inventaire, PAIRES, plateformes, reference, versions, type Apres, type Ligne } from "@/lib/consoles-silo";
import type { Product } from "@/lib/data";
// Blocs du silo consoles (lib/consoles-silo) : sur la mère (facing du rayon, src/lib/facings/consoles.tsx) et sur chaque fille (src/app/quand-acheter/[slug]).
// Textes en français seulement : rien sur le site néerlandais (scripts/nl.mjs). La variante France recalcule tout avec ses magasins.
const pct = (x: number) => `${x > 0 ? "+" : x < 0 ? "−" : ""}${Math.abs(Math.round(x * 100))}\u00a0%`;
const diff = (x: number) => `${x > 0 ? "+" : x < 0 ? "−" : ""}${eur(Math.abs(x))}`;
const court = (d: string) => new Date(d).toLocaleDateString("fr-BE", { day: "numeric", month: "short", timeZone: "UTC" });
// Ce que la mesure du Black Friday couvre vraiment : les jours relevés (« des 29 et 30 novembre 2026 ») et les magasins (« chez Coolblue »).
type BF = ReturnType<typeof apresBF>;
const liste = (l: string[]) => l.length > 1 ? `${l.slice(0, -1).join(", ")} et ${l.at(-1)}` : l[0] ?? "";
const dates = (j: string[]) => { const m = new Set(j.map((d) => d.slice(0, 7))).size === 1; return `${j.length > 1 ? "des" : "du"} ${liste(j.map((d, i) => m && i < j.length - 1 ? String(Number(d.slice(8))).replace(/^1$/, "1er") : le(d)))}`; };
const portee = (b: BF) => `relevés ${dates(b.jours)}, chez ${liste(b.magasins)}`;
const absent = (b: BF) => b.jours.includes(b.bf) ? "" : ` Le Black Friday lui-même (${le(b.bf)}) n’a pas été relevé.`;
// Prix relevés d'une console sur ses 60 derniers jours, les jours relevés autour du Black Friday en fond (SVG serveur, classes de Courbe30).
const W = 640, H = 240, M = { g: 126, d: 12, h: 20, b: 44 };
function Courbe({ p, b: m }: { p: Product; b: BF }) {
  const h = p.history.filter((x) => !x.a), fin = Date.parse(h.at(-1)!.d), pts = h.filter((x) => Date.parse(x.d) >= fin - 60 * 864e5); if (pts.length < 5) return null;
  const t0 = Date.parse(pts[0].d), ps = pts.map((x) => x.p), lo = Math.min(...ps) * 0.97, hi = Math.max(...ps) * 1.03, cur = pts.at(-1)!;
  const x = (d: string) => M.g + ((Date.parse(d) - t0) / Math.max(fin - t0, 864e5)) * (W - M.g - M.d), y = (v: number) => M.h + (1 - (v - lo) / Math.max(hi - lo, 1)) * (H - M.h - M.b);
  const d = pts.map((q, i) => `${i ? `H${x(q.d).toFixed(1)}V` : `M${x(q.d).toFixed(1)} `}${y(q.p).toFixed(1)}`).join("");
  // Zone grisée : les jours relevés de cette fiche entre le lundi du Black Friday et le Cyber Monday. Le plus bas ne compte que les jours en stock.
  const bf = pts.filter((q) => q.d >= m.lundi && q.d <= m.cm), dispo = bf.filter((q) => q.s), bas = dispo.length ? Math.min(...dispo.map((q) => q.p)) : null, epuise = bf.length > 0 && !dispo.length;
  const zone = bf.length ? `Relevés ${dates([...new Set(bf.map((q) => q.d))])}` : "", ton = bas === null ? "c30-prix" : cur.p <= bas ? "c30-ok" : "c30-non";
  return (<figure className="courbe30"><figcaption><b>Prix relevés chaque jour</b>&nbsp;: <a href={`/produit/${p.slug}/`}>{p.name}</a> chez {merchant(p.merchant).name}</figcaption>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Prix de ${p.name} chez ${merchant(p.merchant).name} du ${court(pts[0].d)} au ${court(cur.d)} : ${eur(cur.p)} au dernier relevé${bas !== null ? `, ${eur(bas)} ${zone.toLowerCase()}` : ""}`}>
      {bf.length > 0 && <rect x={x(bf[0].d)} y={M.h} width={Math.max(x(new Date(Date.parse(bf.at(-1)!.d) + 864e5).toISOString()) - x(bf[0].d), 4)} height={H - M.h - M.b} className="c30-zone" />}
      <AxePrix ps={ps} y={y} g={M.g} w={W - M.d} /><path d={d} className="c30-prix" /><circle cx={x(cur.d)} cy={y(cur.p)} r="8" className={ton} />
      <text x={M.g} y={H - 12} className="c30-t">{court(pts[0].d)}</text><text x={W - M.d} y={H - 12} textAnchor="end" className="c30-t">{court(cur.d)}</text></svg>
    <ul className="c30-leg">{bas !== null && <li>{zone} (zone grisée)&nbsp;: <b>{eur(bas)}</b> au plus bas, en stock</li>}{epuise && <li>{zone} (zone grisée)&nbsp;: affichée à {eur(Math.min(...bf.map((q) => q.p)))}, mais en rupture de stock</li>}<li>{bas !== null && <i className={cur.p <= bas ? "c30-k-ok" : "c30-k-non"} aria-hidden="true" />}Dernier relevé ({le(cur.d)})&nbsp;: <b>{eur(cur.p)}</b>{bas !== null && `, ${pct(cur.p / bas - 1)}`}</li></ul></figure>);
}
// Tableau « fin novembre contre dernier relevé », une ligne par modèle, avec son magasin (le prix d'un magasin, pas le meilleur prix du marché).
function TableBF({ b, l, label }: { b: BF; l: Apres[]; label: string }) {
  const col = b.jours.length > 1 ? `${court(b.jours[0])} – ${court(b.jours.at(-1)!)}` : court(b.jours[0]);
  return (<div className="qa-wrap" tabIndex={0} role="group" aria-label={label}><table className="qa-table sd-c sd-t qa-et"><Legende t={label} /><thead><tr><th scope="col">Modèle et magasin</th><th scope="col">Relevé {col}</th><th scope="col">Dernier relevé</th><th scope="col">Écart</th></tr></thead><tbody>
    {l.map((x) => <tr key={x.p.id}><th scope="row"><a href={`/produit/${x.p.slug}/`}>{x.p.name}</a><small>chez {x.chez}</small></th><td data-l={`Relevé ${col}`}>{eur(x.pendant)}</td><td data-l="Dernier relevé">{eur(x.auj)}<small>{court(x.d)}</small></td><td data-l="Écart" className={x.ecart >= 0.01 ? "sd-mt" : x.ecart <= -0.01 ? "sd-ok" : undefined}>{Math.abs(x.ecart) < 0.01 ? "Même prix" : pct(x.ecart)}</td></tr>)}</tbody></table></div>);
}
const article = (one: string) => one.replace(/^(une?|des) /, "");
// Offre en stock mais écartée des comparaisons : son prix est montré avec la raison.
const Ecartee = ({ x }: { x: Ligne }) => <><a href={`/produit/${x.p.slug}/`}>{eur(x.prix!)}</a><small>{x.chez}, {x.sure ? "prix trop haut pour être retenu" : "annonce isolée, non retenue"}</small></>;
// Fille : console seule contre pack, écart entre versions (éditions standard), fin novembre contre aujourd'hui, courbe d'une console suivie.
export function ConsolesFille({ f }: { f: Family }) {
  if (LANGUE !== "fr" || f.cat !== "consoles") return null;
  const v = versions(f), n = article(f.one), paires = (PAIRES[f.slug] ?? []).map(([a, b]) => ({ a, b, e: ecartVersions(f, a, b), r: v.find((x) => (x.nom === a || x.nom === b) && x.rupture) })), bf = apresBF(members(f)), ref = reference(f);
  const flous = v.reduce((s, x) => s + x.flous, 0), ecartes = v.reduce((s, x) => s + x.ecartes, 0);
  if (!v.some((x) => x.seule || x.pack || x.seuleH || x.packH)) return null;
  return (<section aria-labelledby="cs-f"><h2 id="cs-f">{n} seule ou en pack&nbsp;: les prix du jour</h2>
    <div className="qa-wrap" tabIndex={0} role="group" aria-label={`${n} seule ou en pack`}><table className="qa-table sd-c sd-t qa-et"><Legende t={`${n} seule ou en pack`} /><thead><tr><th scope="col">Version</th><th scope="col">Console seule</th><th scope="col">Pack avec jeu ou contenu</th><th scope="col">Écart</th></tr></thead><tbody>
      {v.map((x) => <tr key={x.nom}><th scope="row">{x.nom}<small>{x.seules} console{x.seules > 1 ? "s" : ""} seule{x.seules > 1 ? "s" : ""}, {x.packs} pack{x.packs > 1 ? "s" : ""}</small></th>
        <td data-l="Console seule">{x.seule ? <><a href={`/produit/${x.seule.p.slug}/`}>dès {eur(x.seule.prix!)}</a><small>{x.seule.chez}{!x.seule.fiable && ", offre isolée, non comparée"}</small></> : x.seuleH ? <Ecartee x={x.seuleH} /> : x.rupture ? <>En rupture<small>dernier prix connu {eur(x.rupture.prix)} le {le(x.rupture.d)}, chez {x.rupture.chez}</small></> : <small>Pas en stock</small>}</td>
        <td data-l="Pack avec jeu ou contenu">{x.pack ? <><a href={`/produit/${x.pack.p.slug}/`}>dès {eur(x.pack.prix!)}</a><small>{x.pack.chez}</small></> : x.packH ? <Ecartee x={x.packH} /> : <small>{x.packs ? "Pas en stock" : "Aucun suivi"}</small>}</td>
        <td data-l="Écart" className={x.ecart !== null && x.ecart < 0 ? "sd-ok" : undefined}>{x.ecart === null ? <small>Pas comparable</small> : x.ecart < 0 ? <>Pack moins cher de {eur(-x.ecart)}</> : <>Pack {diff(x.ecart)}</>}</td></tr>)}</tbody></table></div>
    <p className="muted">Meilleur prix en stock, en neuf, tous magasins suivis confondus, au dernier relevé. Chaque modèle compte une fois, quelle que soit sa couleur.{flous > 0 && ` ${flous} pack${flous > 1 ? "s" : ""} au contenu non précisé dans le titre ${flous > 1 ? "ne sont" : "n’est"} pas comparé${flous > 1 ? "s" : ""}.`}{ecartes > 0 && ` ${ecartes} offre${ecartes > 1 ? "s" : ""} en stock à plus de 1,5 fois le prix de la moins chère de sa version (prix anormalement hauts) ${ecartes > 1 ? "sont écartées" : "est écartée"}.`}</p>
    {paires.map(({ a, b, e, r }) => <p key={a} className="stat">{a} contre {b}, éditions standard&nbsp;: {e ? (e.meme ? <>chez {e.ca}, en stock au dernier relevé, {eur(e.pa)} contre {eur(e.pb)}, soit <b>{diff(e.pa - e.pb)}</b>.</> : <>pas de magasin qui ait les deux en stock. Les moins chères en stock&nbsp;: {eur(e.pa)} ({e.ca}) contre {eur(e.pb)} ({e.cb}), soit <b>{diff(e.pa - e.pb)}</b>.</>)
      : r ? <>pas de comparaison, la {r.nom} est en rupture chez les magasins suivis (dernier prix connu {eur(r.rupture!.prix)} le {le(r.rupture!.d)}, chez {r.rupture!.chez}).</> : <>pas de comparaison, faute d’offre fiable en stock des deux côtés (une seule offre, d’un seul vendeur, relevée depuis moins de 14 jours).</>}</p>)}
    {bf.l.length > 0 && <><h3>Fin novembre contre aujourd’hui</h3>
      <p>{`${bf.l.length === 1 ? "Un modèle" : `${bf.l.length} modèles`} en stock, ${portee(bf)} (Cyber Monday ${bf.an} le ${le(bf.cm)}), comparé${bf.l.length > 1 ? "s" : ""} à leur dernier prix relevé chez le même magasin.${absent(bf)}${bf.ok ? "" : ` Trop peu de modèles pour une tendance (moins de ${BF_MIN})\u00a0: voici chacun.`}`}</p>
      <TableBF b={bf} l={bf.l} label={`${n} : fin novembre ${bf.an} et dernier relevé`} /></>}
    {ref && <Courbe p={ref} b={bf} />}
  </section>);
}
// Mère : chaque console et son prix du jour (seule, en pack), l'inventaire du rayon et le Black Friday mesuré sur toutes les consoles.
export function ConsolesMere() {
  if (LANGUE !== "fr") return null;
  const { fs, pc } = plateformes(), inv = inventaire(), bf = apresBF(byCategory("consoles"));
  if (!fs.length) return null;
  return (<section aria-labelledby="cs-m"><h2 id="cs-m">Chaque console, son prix aujourd’hui</h2>
    <div className="qa-wrap" tabIndex={0} role="group" aria-label="Prix du jour par console"><table className="qa-table sd-c sd-t qa-et"><Legende t="Prix du jour par console" /><thead><tr><th scope="col">Console</th><th scope="col">Console seule</th><th scope="col">En pack</th></tr></thead><tbody>
      {fs.map((x) => <tr key={x.f.slug}><th scope="row">{indexee(x.f) ? <a href={x.href}>Quand acheter {x.f.one}</a> : <>Quand acheter {x.f.one}</>}<small>{x.seules} console{x.seules > 1 ? "s" : ""} seule{x.seules > 1 ? "s" : ""}, {x.packs} pack{x.packs > 1 ? "s" : ""}</small></th>
        <td data-l="Console seule">{x.seule ? <>dès {eur(x.seule.prix!)}<small>{x.seule.chez}{!x.seule.fiable && ", offre isolée"}</small></> : <small>Pas en stock</small>}</td><td data-l="En pack" className={x.seule && x.pack && x.pack.prix! < x.seule.prix! ? "sd-ok" : undefined}>{x.pack ? <>dès {eur(x.pack.prix!)}<small>{x.pack.chez}</small></> : <small>–</small>}</td></tr>)}
      {pc.n > 0 && <tr><th scope="row">Consoles PC portables<small>Steam Deck, ROG Ally, Legion Go, Claw&nbsp;: {pc.n} modèle{pc.n > 1 ? "s" : ""}</small></th><td data-l="Console seule">{pc.des ? <><a href={`/produit/${pc.des.p.slug}/`}>dès {eur(pc.des.prix)}</a><small>{pc.des.chez}</small></> : <small>Pas en stock</small>}</td><td data-l="En pack"><small>–</small></td></tr>}</tbody></table></div>
    <p className="muted">Meilleur prix en stock, en neuf, au dernier relevé. Le rayon compte {inv.fiches} fiches magasin pour {inv.consoles} consoles et {inv.packs} packs différents{inv.flous > 0 ? `, ${inv.flous} pack${inv.flous > 1 ? "s" : ""} au contenu non précisé` : ""} et {inv.autres} autres articles (lecteurs à distance, manettes, PC rangés ici par les magasins), qui ne comptent pas dans ces prix.</p>
    {bf.l.length > 0 && <><h3>Après le Cyber Monday {bf.an}&nbsp;: les prix des consoles</h3>
      <Facts items={[{ l: `Consoles ${portee(bf)}`, v: bf.l.length }, ...(bf.ok ? [{ l: "Plus chères au dernier relevé", v: `${bf.plus} (${Math.round((bf.plus / bf.l.length) * 100)}\u00a0%)` }, { l: "Moins chères", v: `${bf.moins} (${Math.round((bf.moins / bf.l.length) * 100)}\u00a0%)` }]
        : [{ l: "Plus chères au dernier relevé", v: bf.plus }, { l: "Moins chères", v: bf.moins }]), { l: "Au même prix", v: bf.pareil }]} />
      <p className="muted">Plus bas prix en stock {dates(bf.jours)} (Cyber Monday le {le(bf.cm)}), comparé au dernier prix relevé en stock chez le même magasin, au moins une semaine plus tard.{absent(bf)}{!bf.ok && ` Moins de ${BF_MIN} consoles mesurées\u00a0: des nombres, pas de pourcentage.`}</p>
      <TableBF b={bf} l={bf.l} label={`Consoles : fin novembre ${bf.an} et dernier relevé`} /></>}
  </section>);
}
