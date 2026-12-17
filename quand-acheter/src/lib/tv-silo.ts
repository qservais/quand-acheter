// Silo « Quand acheter une TV » (docs/seo/2026-12-17-silos-quand-acheter.md) : mère /meilleur-moment-pour-acheter/televiseurs/, filles /quand-acheter/tv-…/
// (marques, OLED, tailles d'écran), guide « faut-il attendre le CES ». Tout est calculé sur les prix relevés ; aucune date ni année écrite ici.
import { CES, PHASES } from "../../config/tv-cycle.mjs";
import { byCategory, inStock, type Product } from "./data";
import { best } from "./offers";
import { annee, pouces } from "./facings/tech/lire";
import { families, members, type Family } from "./families";
export { PHASES };
export const MERE = "/meilleur-moment-pour-acheter/televiseurs/";
export const estTv = (f: Family) => f.cat === "televiseurs";
export const fillesTv = () => families.filter(estTv);
// Dates du CES d'une année, si l'organisateur les a publiées (config/tv-cycle.mjs).
export const ces = (y: number): [string, string] | null => (CES as unknown as Record<string, [string, string]>)[String(y)] ?? null;
const med = (l: number[]) => { const a = l.toSorted((x, y) => x - y), k = a.length >> 1; return a.length ? (a.length % 2 ? a[k] : (a[k - 1] + a[k]) / 2) : null; };
const J = 864e5, jours = (p: Product) => (Date.parse(p.history.at(-1)!.d) - Date.parse(p.history[0].d)) / J;
// Au plus bas relevé : prix du jour en stock au niveau (0,5 % près) du plus bas prix connu de la fiche, suivie depuis au moins 14 jours (comme lib/families, rows).
export const auPlusBas = (p: Product) => { const o = best(p); if (!o.stock || jours(p) < 14) return false; return o.price <= Math.min(...p.history.map((h) => h.p)) * 1.005; };
// Chiffres d'une liste de téléviseurs : fourchette du jour, plus bas relevé et sa date, modèles au plus bas.
// Seulement les fiches dont la diagonale se lit : un support mural ou un câble rangé avec les téléviseurs ne fait ni le prix d'entrée ni le plus bas.
export function chiffres(tous: Product[]) {
  const ps = tous.filter((p) => pouces(p.name, "televiseurs") != null);
  const st = ps.filter((p) => best(p).stock), prix = st.map((p) => best(p).price).sort((a, b) => a - b), suivis = st.filter((p) => jours(p) >= 14), bas = suivis.filter(auPlusBas).sort((a, b) => best(a).price - best(b).price);
  // Plus bas relevé de la liste : le prix le plus bas jamais vu sur une de ces fiches (archives comprises), avec sa date et sa fiche.
  const pb = ps.flatMap((f) => f.history.map((h) => ({ f, d: h.d, prix: h.p }))).sort((a, b) => a.prix - b.prix || b.d.localeCompare(a.d))[0];
  return { n: st.length, min: prix[0] ?? null, mediane: med(prix), max: prix.at(-1) ?? null, suivis: suivis.length, bas, plusBas: pb ?? null, depuis: ps.flatMap((p) => p.history.filter((h) => !h.a).map((h) => h.d)).sort()[0] ?? "" };
}
// Écart entre générations, à série et taille égales (LG C5 contre C6 en 55″, Samsung S90F contre S90H…), les deux en stock aujourd'hui.
// Lecture prudente des noms : sans série et année lisibles, la fiche ne compte pas. Les paires sont la donnée du guide « CES » et du bloc de la mère.
const SAMSUNG = /\b(S\d{2}|QN\d{2,3}|Q\d{1,2}|R\d{2}|U\d{4})([DFH])/i, ANS: Record<string, number> = { D: 2024, F: 2025, H: 2026 };
const serie = (p: Product): { s: string; y: number } | null => {
  const n = p.name, t = n.replace(/\b(?:QE|GQ|TQ|MRE)\d{2}/i, " ");
  if (/^samsung/i.test(n)) { const m = t.match(SAMSUNG); return m ? { s: m[1].toUpperCase(), y: ANS[m[2].toUpperCase()] } : null; }
  if (/^lg/i.test(n)) { const m = t.match(/\b(?:OLED\d{2})?([BCGM])(\d)\d?\b/i); return m ? { s: `OLED ${m[1].toUpperCase()}`, y: 2020 + Number(m[2]) } : null; }
  if (/^sony/i.test(n)) { const m = n.match(/bravia (\d)/i), y = annee(n); return m && y ? { s: `Bravia ${m[1]}`, y } : null; }
  return null;
};
export type PaireTv = { cle: string; marque: string; taille: number; serie: string; ancien: { p: Product; prix: number; y: number }; nouveau: { p: Product; prix: number; y: number }; ecart: number };
export const PAIRES_MIN = 5;
let cache: PaireTv[] | null = null;
export const pairesTv = (): PaireTv[] => cache ??= (() => {
  const g = new Map<string, { p: Product; y: number }[]>();
  for (const p of byCategory("televiseurs").filter((x) => best(x).stock)) { const s = serie(p), t = pouces(p.name, "televiseurs"); if (!s || !t) continue; const marque = p.name.split(" ")[0];
    const k = `${marque}|${t}|${s.s}`; g.set(k, [...(g.get(k) ?? []), { p, y: s.y }]); }
  const out: PaireTv[] = [];
  for (const [k, l] of g) { const yN = Math.max(...l.map((x) => x.y)), n = l.filter((x) => x.y === yN), o = l.filter((x) => x.y === yN - 1); if (!n.length || !o.length) continue;
    const bas = (x: { p: Product; y: number }[]) => x.toSorted((a, b) => best(a.p).price - best(b.p).price)[0], a = bas(o), b = bas(n), [marque, t, s] = k.split("|");
    out.push({ cle: k, marque, taille: Number(t), serie: s, ancien: { p: a.p, prix: best(a.p).price, y: a.y }, nouveau: { p: b.p, prix: best(b.p).price, y: b.y }, ecart: best(a.p).price / best(b.p).price - 1 }); }
  return out.sort((a, b) => a.ecart - b.ecart);
})();
export const paires = () => { const l = pairesTv(); return { l, n: l.length, mediane: med(l.map((x) => x.ecart)), ok: l.length >= PAIRES_MIN, an: Math.max(0, ...l.map((x) => x.nouveau.y)) }; };
// Part du rayon au plus bas relevé aujourd'hui, et gammes de l'année contre l'année d'avant en stock (année lue dans le nom).
export function rayonTv() {
  const ps = byCategory("televiseurs"), c = chiffres(ps), st = ps.filter((p) => best(p).stock), y = Math.max(0, ...ps.map((p) => annee(p.name) ?? 0));
  return { ...c, an: y, deLAnnee: st.filter((p) => annee(p.name) === y).length, avant: st.filter((p) => annee(p.name) === y - 1).length, jour: ps.map((p) => p.lastSeen).sort().at(-1) ?? "" };
}
// Membres d'une fille du silo (taille, marque, OLED) en stock.
export const tvDe = (f: Family) => members(f).filter(inStock);
