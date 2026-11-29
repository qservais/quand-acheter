import { category, eur } from "./data";
import { all as allModels, type Model } from "./models";
import { slugify } from "./collections";
export type Duel = { slug: string; a: Model; b: Model; kind: "generation" | "gamme" };
let cache: Duel[] | null = null;
const GEN = /(?<![\d"])(?<=[a-z\s-])(\d{1,2})(?=[a-z]?\b)(?!\s?(?:"|pouces|mm|go|to|,\d))/g;
// a : le plus récent ou le plus haut de gamme. L’adresse reste stable même en rupture.
export const duels = (): Duel[] => cache ??= (() => {
  const ms = allModels(), key = (m: Model) => `${m.cat}|${m.brand.toLowerCase()}|${m.base.toLowerCase()}`, idx = new Map(ms.map((m) => [key(m), m])), out: Duel[] = [], seen = new Set<string>();
  const add = (a: Model, b: Model, kind: Duel["kind"]) => { const s = `${slugify(a.full)}-ou-${slugify(b.full)}`, r = `${slugify(b.full)}-ou-${slugify(a.full)}`; if (a === b || seen.has(s) || seen.has(r)) return; seen.add(s); out.push({ slug: s, a, b, kind }); };
  for (const a of ms) { const base = a.base.toLowerCase(), pre = `${a.cat}|${a.brand.toLowerCase()}|`;
    for (const m of base.matchAll(GEN)) { const n = Number(m[1]); let hit: Model | undefined; for (const d of [1, 2]) { if (n - d < 1) break; hit = idx.get(`${pre}${base.slice(0, m.index)}${n - d}${base.slice(m.index! + m[1].length)}`); if (hit) break; } if (hit) { add(a, hit, "generation"); break; } }
    for (const suf of [" pro", " max", " ultra", " plus", " fe"]) if (base.endsWith(suf)) { const b = idx.get(pre + base.slice(0, -suf.length)); if (b) suf === " fe" ? add(b, a, "gamme") : add(a, b, "gamme"); } }
  return out;
})();
const gone = (d: Duel) => !d.a.on && !d.b.on ? `${d.a.full} et ${d.b.full} sont indisponibles aujourd’hui.` : !d.a.on ? `${d.a.full} est indisponible aujourd’hui. ${d.b.full} démarre à ${eur(d.b.min)}.` : !d.b.on ? `${d.b.full} est indisponible aujourd’hui. ${d.a.full} démarre à ${eur(d.a.min)}.` : "";
export const ready = (d: Duel) => d.a.on && d.b.on;
export const verdict = (d: Duel) => { if (!ready(d)) return gone(d); const g = Math.round((d.a.min - d.b.min) * 100) / 100, pct = Math.round((Math.abs(g) / Math.max(d.a.min, d.b.min)) * 100); return g > 0 ? `${d.b.full} démarre à ${eur(d.b.min)}, soit ${eur(g)} de moins (${pct} %) que ${d.a.full}, dès ${eur(d.a.min)}.` : g < 0 ? `${d.a.full} démarre à ${eur(d.a.min)}, soit ${eur(-g)} de moins que ${d.b.full} (${eur(d.b.min)}).` : `Les deux démarrent au même prix : ${eur(d.a.min)}.`; };
export const advice = (d: Duel) => { if (!ready(d)) return "Attendez le retour en stock pour comparer, ou visez le plus bas prix connu."; const g = d.a.min - d.b.min, r = g / d.a.min; if (d.kind === "gamme") return g <= 0 ? `Le modèle le plus haut de gamme n’est pas plus cher aujourd’hui : prenez ${d.a.full}.` : r < 0.12 ? `L’écart est faible : ${d.a.full} mérite d’être regardé en premier.` : `L’écart est net : ${d.b.full} suffit si ses options vous conviennent.`;
  return g <= 0 ? `Le plus récent n’est pas plus cher aujourd’hui : prenez ${d.a.full}.` : r < 0.1 ? `L’écart est faible : à ce prix, ${d.a.full} est plus logique, il sera mis à jour plus longtemps.` : r < 0.25 ? `L’économie est réelle sans être énorme : choisissez ${d.b.full} si le prix passe avant tout.` : `L’économie est importante : ${d.b.full} est le choix économique.`; };
export const catName = (d: Duel) => category(d.a.cat)!.name;
