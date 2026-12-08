import { titreQuand } from "@/lib/titres";
import { byCategory, category, eur, inStock, MONTHS, withVerdict, type Category, type Product } from "@/lib/data";
import { best } from "@/lib/offers";
import SaisonRoue, { liste } from "@/components/facings/saison-roue";
import { bars, batterie, dim, dims, ENERGIE, energie, kw, position, rang as rangPrix, type, typesDe, volts, watts, type Energie, type Position } from "./saison/lire";
import { moment } from "./saison/moment";
import type { Facing, Opt, P, Repere } from "./types";
// Rayons saisonniers : le moment compte plus que tout. En tête, la roue de l'année (meilleurs mois, aujourd'hui, l'attente)
// et le thermomètre des prix du jour, comparés aux prix déjà connus de chaque modèle. Par défaut, les modèles au plus bas connu d'abord.
const CATS = ["chauffages", "poeles", "couvertures-chauffantes", "humidificateurs", "deshumidificateurs", "climatiseurs", "tondeuses-gazon", "outils-jardin", "nettoyeurs-haute-pression", "barbecues", "grills", "piscines"];
const moisAn = (d: string) => new Date(d).toLocaleDateString("fr-BE", { month: "long", year: "numeric", timeZone: "UTC" });
const jourLong = (d: Date) => { const t = d.toLocaleDateString("fr-BE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }); return d.getUTCDate() === 1 ? t.replace(/^1 /, "1er ") : t; };
const nbsp = (t: string) => t.replace(/ ([:;?!])/g, " $1");
const s = (n: number) => (n > 1 ? "s" : "");

// Ce qui se lit dans le nom et se montre sur la photo : puissance, tension, pression, dimensions ou énergie.
function puce(cat: string, n: string): string | null {
  const e = energie(cat, n), t = type(cat, n);
  if (cat === "chauffages" || cat === "poeles") { const w = watts(n); return w ? kw(w) : null; }
  if (cat === "tondeuses-gazon" || cat === "outils-jardin") return e === "batterie" ? volts(n) ?? ENERGIE.batterie : e === "secteur" ? (watts(n) ? `${watts(n)} W` : ENERGIE.secteur) : e ? ENERGIE[e] : null;
  if (cat === "barbecues") return e === "bois" ? "Bois, brasero" : e ? ENERGIE[e] : null;
  if (cat === "nettoyeurs-haute-pression") { const b = bars(n); return b ? `${b} bar` : null; }
  if (cat === "piscines") { const d = dims(n); return d ? dim(d) : null; }
  if (cat === "grills" || cat === "couvertures-chauffantes") return t?.[1] ?? null;
  return null;
}
// Position du prix du jour, seulement quand la carte montre le prix de ce marchand-là.
const pos = (p: Product): Position | null => { const b = best(p); return b.own ? position(p) : null; };
const ligne = (x: Position) => x.k === "bas" ? <>Au plus bas depuis {moisAn(x.depuis)}</> : x.k === "stable" ? <>Prix stable depuis {moisAn(x.depuis)}</> : <>+{Math.round((x.cur / x.min - 1) * 100)}{" "}% sur le plus bas ({eur(x.min)})</>;

// Filtres. « Prix du jour » vaut pour tous les rayons ; les autres sont propres au rayon.
const opt = (v: string, l: string, t: (n: string, p: Product) => boolean): Opt => ({ v, l, t });
const prixDuJour: Repere = { id: "jour", nom: "Prix du jour", opts: [opt("bas", "Au plus bas connu", (_, p) => pos(p)?.k === "bas"), opt("stable", "Prix stable", (_, p) => pos(p)?.k === "stable"), opt("haut", "Au-dessus du plus bas", (_, p) => pos(p)?.k === "haut")] };
const parEnergie = (cat: string, l: Energie[], nom = "Énergie"): Repere => ({ id: "energie", nom, opts: l.map((e) => opt(e, e === "bois" && cat === "barbecues" ? "Bois, brasero" : ENERGIE[e], (n) => energie(cat, n) === e)) });
const parType = (cat: string, nom = "Type"): Repere => ({ id: "type", nom, opts: typesDe(cat).filter(([v], i, l) => l.findIndex((x) => x[0] === v) === i).map(([v, l]) => opt(v, l, (n) => type(cat, n)?.[0] === v)) });
const tranches = (id: string, nom: string, f: (n: string) => number | null, l: [string, string, number, number][]): Repere => ({ id, nom, opts: l.map(([v, lb, a, b]) => opt(v, lb, (n) => { const x = f(n); return x !== null && x > a && x <= b; })) });
const parBatterie = (cat: string): Repere => ({ id: "batt", nom: "Batterie", opts: [opt("avec", "Fournie", (n) => energie(cat, n) === "batterie" && batterie(n) === "avec"), opt("sans", "Non fournie", (n) => energie(cat, n) === "batterie" && batterie(n) === "sans")] });
function reperes(cat: string): Repere[] {
  const r: Record<string, Repere[]> = {
    chauffages: [parType(cat), parEnergie(cat, ["secteur", "gaz"]), tranches("puissance", "Puissance", watts, [["1000", "Jusqu’à 1 000 W", 0, 1000], ["2000", "1 001 à 2 000 W", 1000, 2000], ["plus", "Plus de 2 000 W", 2000, 1e6]])],
    poeles: [parType(cat, "Combustible"), tranches("puissance", "Puissance", watts, [["6", "Jusqu’à 6 kW", 0, 6000], ["9", "6,1 à 9 kW", 6000, 9000], ["plus", "Plus de 9 kW", 9000, 1e6]])],
    "tondeuses-gazon": [parEnergie(cat, ["robot", "batterie", "secteur", "thermique"], "Type"), parBatterie(cat)],
    "outils-jardin": [parType(cat, "Outil"), parEnergie(cat, ["batterie", "secteur", "thermique"]), parBatterie(cat)],
    barbecues: [parEnergie(cat, ["gaz", "charbon", "bois", "secteur", "pellets"], "Combustible")],
    grills: [parType(cat)],
    piscines: [parType(cat), tranches("taille", "Taille", (n) => dims(n)?.l ?? null, [["3", "Moins de 3 m", 0, 3], ["5", "3 à 5 m", 3, 5], ["plus", "Plus de 5 m", 5, 1e3]])],
    "nettoyeurs-haute-pression": [tranches("pression", "Pression", bars, [["120", "Jusqu’à 120 bar", 0, 120], ["150", "121 à 150 bar", 120, 150], ["plus", "Plus de 150 bar", 150, 1e3]])],
    "couvertures-chauffantes": [parType(cat)],
  };
  return [prixDuJour, ...(r[cat] ?? [])];
}

// Le rayon aujourd'hui : modèles en stock (un par modèle) dont on connaît les prix depuis au moins deux mois.
function thermo(cartes: Product[]) {
  const st = cartes.filter(inStock), l = st.map(pos).filter((x) => !!x), n = l.length, c = (k: Position["k"]) => l.filter((x) => x.k === k).length;
  const depuis = l.map((x) => x.depuis).sort()[0];
  // Au-dessus d'au moins 5 % : un écart qui compte, pas un arrondi.
  // Assez de recul seulement si au moins six modèles, et au moins un quart de ceux en stock.
  return { n, assez: n >= Math.max(6, st.length / 4), bas: c("bas"), stable: c("stable"), haut: c("haut"), h5: l.filter((x) => x.k === "haut" && x.cur >= x.min * 1.05).length, depuis };
}
function Haut({ c, cartes }: { c: Category; ps: P[]; cartes: P[] }) {
  const m = moment(c.bestMonths), t = thermo(cartes), today = new Date(), jour = today.toLocaleDateString("fr-BE", { day: "numeric", month: "long", timeZone: "UTC" });
  const titre = m.on ? "Acheter maintenant" : `Attendre jusqu’à ${MONTHS[m.prochain - 1]}`;
  const quand = m.on ? `${MONTHS[m.mois - 1][0].toUpperCase()}${MONTHS[m.mois - 1].slice(1)} fait partie des meilleurs mois, jusqu’au ${jourLong(m.fin!)}.` : `Prochain mois favorable dans ${m.jours} jours, le ${jourLong(m.debut!)}.`;
  const label = `Meilleurs mois : ${liste(c.bestMonths)}. Aujourd’hui, ${jour} : ${m.on ? "mois favorable" : `${m.jours} jours avant ${MONTHS[m.prochain - 1]}`}.`;
  const w = (k: number) => `${(k / t.n) * 100}%`;
  const tendance = t.h5 >= 2 * t.bas && t.h5 >= 3 ? <>{t.h5} modèle{t.h5 > 1 ? "s" : ""} coûte{t.h5 > 1 ? "nt" : ""} au moins 5{"\u00a0"}% de plus que leur plus bas connu, contre {t.bas} à leur plus bas{"\u00a0"}: le rayon est plutôt cher en ce moment.</>
    : t.bas >= 2 * t.h5 && t.bas >= 3 ? <>{t.bas} modèle{t.bas > 1 ? "s" : ""} {t.bas > 1 ? "sont" : "est"} à leur plus bas connu, contre {t.h5} à 5{"\u00a0"}% ou plus au-dessus{"\u00a0"}: le rayon est plutôt bon marché en ce moment.</>
    : <>{t.bas} au plus bas connu, {t.h5} à 5{"\u00a0"}% ou plus au-dessus{"\u00a0"}: pas de tendance nette.</>;
  return (
    <section className="sz" aria-label="Le bon moment pour acheter">
      <SaisonRoue c={c} m={m} label={label} />
      <div className="sz-v">
        <p className="sz-d">Le {jour}</p>
        <p className={`sz-t${m.on ? " on" : ""}`}>{titre}</p>
      </div>
      <p className="sz-q sz-w">{quand} {nbsp(c.why)}</p>
      <div className="sz-th">
        {t.assez ? <>
          <p className="sz-h">Prix du jour de {t.n} modèles, comparés à leurs prix connus depuis {moisAn(t.depuis!)}</p>
          <div className="sz-bar" role="img" aria-label={`${t.bas} au plus bas connu, ${t.stable} au prix stable, ${t.haut} au-dessus de leur plus bas`}>{t.bas > 0 && <i className="b" style={{ width: w(t.bas) }} />}{t.stable > 0 && <i className="s" style={{ width: w(t.stable) }} />}{t.haut > 0 && <i className="h" style={{ width: w(t.haut) }} />}</div>
          <ul className="sz-leg"><li className="b"><b>{t.bas}</b> au plus bas</li><li className="s"><b>{t.stable}</b> prix stable{s(t.stable)}</li><li className="h"><b>{t.haut}</b> au-dessus</li></ul>
          <p className="sz-q">{tendance}{t.stable > t.n / 2 && <> Ici, la plupart des prix ne bougent pas{" "}: attendre ne les fait pas toujours baisser.</>}</p>
        </> : <p className="sz-q">Pas encore assez d’historique pour comparer les prix du jour{" "}: nous les relevons chaque jour depuis le {jourLong(new Date(byCategory(c.slug).map((p) => p.firstSeen).sort()[0] ?? today.toISOString()))}.</p>}
      </div>
    </section>);
}

export const saison: Facing = {
  id: "saison",
  cats: CATS,
  h1: (c) => `${c.name} : acheter maintenant ou attendre ?`,
  lead: (c, ps) => { const st = ps.filter(inStock), k = st.filter((p) => pos(p)).length;
    return <>{st.length} produits en stock, prix relevés chaque jour en Belgique.{k > 0 && <> Pour {k} d’entre eux, le prix du jour est comparé aux prix connus depuis plus de deux mois.</>}</>; },
  meta: (c) => { const m = moment(c.bestMonths), st = byCategory(c.slug).filter(inStock), b = st.filter((p) => pos(p)?.k === "bas").length;
    return { title: titreQuand(c, "Meilleurs mois et prix du jour"), description: `${c.name} : meilleurs mois ${liste(c.bestMonths)}. ${m.on ? "C’est le moment d’acheter." : `Prochain mois favorable : ${MONTHS[m.prochain - 1]}, dans ${m.jours} jours.`} ${st.length} produits en stock${b ? `, dont ${b} au plus bas connu` : ""}.` }; },
  rang: (p) => rangPrix(p) + ({ good: 0, ok: 0.001, wait: 0.002, none: 0.003 })[withVerdict(p).v.tone],
  tri: "Au plus bas d’abord",
  reperes,
  carte: (p) => { const x = pos(p), u = puce(p.category, p.name);
    if (!x && !u) return null;
    return { puce: u ? <span className="sz-pu">{u}</span> : undefined, sous: x ? <span className={`sz-so ${x.k}`}>{ligne(x)}</span> : undefined }; },
  fiche: (p) => { const c = category(p.category)!, m = moment(c.bestMonths), x = pos(p), u = puce(p.category, p.name);
    return <p className="sz-fi">{u && <><b>{u}</b><span aria-hidden="true"> · </span></>}{x && <><span className={`sz-so ${x.k}`}>{ligne(x)}</span><span aria-hidden="true"> · </span></>}{m.on ? <>Bon mois pour acheter</> : <>Meilleurs mois{" "}: {liste(c.bestMonths)}</>}</p>; },
  Haut,
};
