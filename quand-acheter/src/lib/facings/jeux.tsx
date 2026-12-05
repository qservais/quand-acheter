import type { CSSProperties } from "react";
import { byCategory, category, eur, MONTHS, type Category, type Product } from "@/lib/data";
import { jour } from "@/lib/when";
import steam from "../../../data/steam.json";
import type { Facing, P } from "./types";
// Jeux PC (Steam) : la question est « est-ce une vraie remise, et quand reviennent les soldes ? ».
// Steam ne nous donne pas son prix d'origine : la remise se compte sur le plus haut prix que nous avons relevé.
const SEUIL = 0.05;
type Etat = { now: number; hi: number; lo: number; ld: string; debut: string; off: number; bas: boolean; cas: "promo" | "vu" | "meme" | "varie" };
const cache = new WeakMap<Product, Etat>();
export function etat(p: Product): Etat {
  const c = cache.get(p); if (c) return c;
  const h = p.history, now = h.at(-1)!.p, hi = Math.max(...h.map((x) => x.p)), lo = Math.min(...h.map((x) => x.p)), off = 1 - now / hi;
  const ld = h.findLast((x) => x.p === lo)!.d, bas = now <= lo * 1.005;
  const cas = off >= SEUIL ? "promo" : lo <= now * (1 - SEUIL) ? "vu" : hi - lo < 0.01 ? "meme" : "varie";
  const e = { now, hi, lo, ld, debut: h[0].d, off, bas, cas } as const; cache.set(p, e); return e;
}
const court = (d: string) => new Date(d).toLocaleDateString("fr-BE", { day: "numeric", month: "short", timeZone: "UTC" }).replace(" ", "\u00a0");
const abr = (i: number) => new Date(Date.UTC(2026, i, 15)).toLocaleDateString("fr-BE", { month: "short", timeZone: "UTC" });
const pc = (x: number) => `−${Math.round(x * 100)} %`;
// Ordre des meilleures ventes Steam au moment de l'ajout : départage les jeux à remise égale.
const VENTES = new Map(steam.ids.map((id, i) => [`steam-${id}`, i]));
// Mois de soldes Steam : ceux du rayon (config/categories.mjs), à partir du mois en cours.
function prochain(c: Category) {
  const now = new Date(), m0 = now.getMonth() + 1, m = [...c.bestMonths].sort((a, b) => ((a - m0 + 12) % 12) - ((b - m0 + 12) % 12))[0];
  return { m, dans: (m - m0 + 12) % 12, an: m < m0 ? now.getFullYear() + 1 : now.getFullYear() };
}
const debut = (ps: Product[]) => ps.map((p) => p.history[0].d).sort()[0];
const promos = (ps: Product[]) => ps.filter((p) => etat(p).cas === "promo");
const dans = (n: number) => n === 0 ? "ce mois-ci" : n === 1 ? "le mois prochain" : `dans ${n} mois`;
// Repère du rayon : les promos jour par jour (nos relevés) et l'année des soldes Steam (les mois du rayon).
function Haut({ c, ps }: { c: Category; ps: P[] }) {
  const jours = [...new Set(ps.flatMap((p) => p.history.map((h) => h.d)))].sort().slice(-60);
  const serie = jours.map((d) => { let n = 0, t = 0; for (const p of ps) { const x = p.history.findLast((h) => h.d <= d); if (!x) continue; t++; if (x.p <= etat(p).hi * (1 - SEUIL)) n++; } return { d, n, t }; });
  const der = serie.at(-1), top = serie.reduce((a, b) => (b.n > a.n ? b : a), serie[0]), k = prochain(c), m0 = new Date().getMonth();
  return (<section className="jx-haut" aria-label="Promos et soldes Steam">
    {der && serie.length > 1 && <div className="jx-pouls">
      <p className="jx-k"><b>{der.n}</b><span>jeux en promo le {court(der.d)}, sur {der.t} suivis</span></p>
      <div className="jx-graph" style={{ "--j": serie.length } as CSSProperties}>
      <div className="jx-bars" role="img" aria-label={`Jeux sous leur plus haut prix relevé : ${top.n} le ${court(top.d)}, ${der.n} le ${court(der.d)}`}>
        {serie.map((s) => <i key={s.d} className={s === der ? "on" : undefined} style={{ "--h": top.n ? s.n / top.n : 0 } as CSSProperties} />)}
      </div>
      <p className="jx-axe" aria-hidden="true"><span>{court(serie[0].d)}</span><span>{court(der.d)}</span></p></div>
      <p className="jx-cap">Jeux sous leur plus haut prix relevé, jour par jour</p>
    </div>}
    <div className="jx-an">
      <p className="jx-k"><b>{MONTHS[k.m - 1]}</b><span>prochaines soldes Steam, {dans(k.dans)}</span></p>
      <ol className="jx-mois" aria-label="Mois des soldes Steam">{MONTHS.map((m, i) => { const s = c.bestMonths.includes(i + 1); const a = abr(i); return <li key={m} className={`${s ? "s" : ""}${i === m0 ? " now" : ""}`.trim() || undefined} aria-current={i === m0 ? "date" : undefined}><span className="jx-l" aria-hidden="true">{a[0].toUpperCase()}</span><span className="jx-m" aria-hidden="true">{a}</span><span className="sr">{m}{s && ", soldes"}</span></li>; })}</ol>
      <p className="jx-why">{c.why.replace(/ ([:;?!])/g, " $1")}</p>
    </div>
  </section>);
}
export const jeux: Facing = {
  id: "jeux",
  cats: ["jeux-pc"],
  h1: () => "Jeux PC : remises Steam et prochaines soldes",
  lead: (c, ps) => { const n = promos(ps).length, vu = ps.filter((p) => etat(p).cas === "vu").length;
    return <>Le prix Steam belge de {ps.length} jeux, relevé chaque jour depuis le {jour(debut(ps))}. La remise se compte sur le plus haut prix relevé, pas sur un prix barré.{n > 0 && <> Aujourd’hui, <b>{n} en promo</b>.</>}{vu > 0 && <> {vu} autres ont déjà été vus moins cher.</>}</>; },
  meta: (c) => { const all = byCategory(c.slug), ps = promos(all), k = prochain(c), max = Math.max(0, ...ps.map((p) => etat(p).off));
    return { title: "Jeux PC en promo sur Steam : vraies remises et prochaines soldes", description: `Le prix Steam belge de ${all.length} jeux PC, relevé chaque jour. ${ps.length} en promo aujourd’hui${max ? `, jusqu’à ${pc(max)}` : ""}. Prochaines soldes Steam : ${MONTHS[k.m - 1]} ${k.an}.` }; },
  rang: (p) => { const e = etat(p), v = VENTES.get(p.id) ?? 9999; return e.cas === "promo" ? -e.off * 1000 + v / 1e5 : v; },
  tri: "Plus fortes remises",
  reperes: () => [{ id: "remise", nom: "Remise", opts: [
    { v: "promo", l: "En promo", t: (_, p) => etat(p).cas === "promo" },
    { v: "moitie", l: "−50\u00a0% ou plus", t: (_, p) => etat(p).off >= 0.5 },
    { v: "vu", l: "Déjà vu moins cher", t: (_, p) => etat(p).cas === "vu" },
  ] }, { id: "prix", nom: "Prix", opts: [
    // Le filtre Budget du site monte par 50 € : trop large pour des jeux.
    { v: "10", l: "Moins de 10\u00a0€", t: (_, p) => etat(p).now < 10 },
    { v: "20", l: "10 à 20\u00a0€", t: (_, p) => etat(p).now >= 10 && etat(p).now < 20 },
    { v: "40", l: "20 à 40\u00a0€", t: (_, p) => etat(p).now >= 20 && etat(p).now < 40 },
    { v: "plus", l: "40\u00a0€ et plus", t: (_, p) => etat(p).now >= 40 },
  ] }],
  carte: (p) => { const e = etat(p), barre = <span className="jx-bar" aria-hidden="true" style={{ "--n": e.now / e.hi, "--l": e.lo / e.hi } as CSSProperties} />;
    if (e.cas === "promo") return { puce: <span className="jx-off"><b>{pc(e.off)}</b>{e.bas && <small>plus bas relevé</small>}</span>, sous: <span className="sac jx-s jx-promo">{barre}<span>au lieu de <s>{eur(e.hi)}</s></span></span> };
    if (e.cas === "vu") return { sous: <span className="sac jx-s jx-vu">{barre}<span>vu à <b>{eur(e.lo)}</b> le {court(e.ld)}</span></span> };
    if (e.cas === "meme") return { sous: <span className="sac jx-s">même prix depuis le {court(e.debut)}</span> };
    return { sous: <span className="sac jx-s">plus bas relevé : {eur(e.lo)}</span> }; },
  fiche: (p) => { const e = etat(p), c = category(p.category), k = c && prochain(c);
    const soldes = k ? <> Prochaines soldes Steam : <b>{MONTHS[k.m - 1]}</b>, {dans(k.dans)}.</> : null;
    if (e.cas === "promo") return <p className="pp-kg jx-fiche"><b>{pc(e.off)}</b> par rapport au plus haut prix relevé ({eur(e.hi)}){e.bas ? <>, et au plus bas relevé depuis le {jour(e.debut)}</> : null}.</p>;
    if (e.cas === "vu") return <p className="pp-kg jx-fiche">Déjà vu à <b>{eur(e.lo)}</b> le {jour(e.ld)}, soit {Math.round((1 - e.lo / e.now) * 100)}{"\u00a0"}% de moins qu’aujourd’hui.{soldes}</p>;
    return <p className="pp-kg jx-fiche">{e.cas === "meme" ? <>Même prix depuis le {jour(e.debut)}, pas encore de promo relevée.</> : <>Plus bas relevé : <b>{eur(e.lo)}</b>.</>}{soldes}</p>; },
  Haut,
};
