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
const J = 864e5;
// Nos propres relevés (sans les prix d'archive) : l'ancienneté de suivi se compte sur eux seuls, pas sur un prix d'archive isolé.
const propres = (p: Product) => p.history.filter((h) => !h.a);
const suivi = (p: Product) => { const l = propres(p); return l.length > 0 && (Date.parse(l.at(-1)!.d) - Date.parse(l[0].d)) / J >= 14; };
// Au plus bas relevé après une vraie baisse : en stock, suivie depuis au moins 14 jours de nos relevés, prix du jour au niveau (0,5 % près) du plus bas prix connu
// de la fiche ET au moins BAISSE sous le plus haut de nos relevés. Un prix qui n'a jamais bougé n'est pas « au plus bas » : il est « stable ».
export const BAISSE = 0.02;
export const etat = (p: Product): "bas" | "stable" | null => {
  const o = best(p); if (!o.stock || !suivi(p)) return null;
  const l = propres(p).map((h) => h.p), hi = Math.max(...l), lo = Math.min(...l);
  if (o.price <= Math.min(...p.history.map((h) => h.p)) * 1.005 && o.price <= hi * (1 - BAISSE)) return "bas";
  return hi <= lo * (1 + BAISSE) && Math.abs(o.price / hi - 1) < BAISSE ? "stable" : null;
};
export const auPlusBas = (p: Product) => etat(p) === "bas";
// Chiffres d'une liste de téléviseurs : fourchette du jour, plus bas relevé et sa date, modèles au plus bas, prix stables. Tous sur le même ensemble :
// seulement les fiches dont la diagonale se lit (un support mural ou un câble rangé avec les téléviseurs ne fait ni le prix d'entrée ni le plus bas).
export function chiffres(tous: Product[]) {
  const ps = tous.filter((p) => p.category === "televiseurs" && pouces(p.name, "televiseurs") != null);
  const st = ps.filter((p) => best(p).stock), prix = st.map((p) => best(p).price).sort((a, b) => a - b), suivis = st.filter(suivi), bas = suivis.filter(auPlusBas).sort((a, b) => best(a).price - best(b).price);
  // Plus bas relevé : le prix le plus bas jamais vu sur ces fiches (archives comprises) ou aujourd'hui (meilleur magasin en stock), avec sa date et sa fiche.
  const pb = [...ps.flatMap((f) => f.history.map((h) => ({ f, d: h.d, prix: h.p }))), ...st.map((f) => ({ f, d: f.lastSeen.slice(0, 10), prix: best(f).price }))].sort((a, b) => a.prix - b.prix || b.d.localeCompare(a.d))[0];
  return { ps, n: st.length, min: prix[0] ?? null, mediane: med(prix), max: prix.at(-1) ?? null, suivis: suivis.length, bas, stables: suivis.filter((p) => etat(p) === "stable").length, plusBas: pb ?? null, depuis: ps.flatMap((p) => propres(p).map((h) => h.d)).sort()[0] ?? "" };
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
// Paires groupées par années réelles (gamme d'avant, gamme d'après) : une série Sony 2024 contre 2025 ne se range pas sous « 2025 contre 2026 ».
// Le chiffre d'un groupe dit toujours de quoi il est fait : nombre de paires, marques, technologie et séries (decrire).
export type GroupePaires = { a0: number; a1: number; l: PaireTv[]; n: number; mediane: number | null; texte: string };
const liste = (l: string[]) => l.length > 1 ? `${l.slice(0, -1).join(", ")} et ${l.at(-1)}` : l[0] ?? "";
export const decrire = (l: PaireTv[]) => {
  const marques = [...new Set(l.map((x) => x.marque))], oled = l.every((x) => [x.ancien.p.name, x.nouveau.p.name].every((n) => /oled/i.test(n)));
  const series = [...new Set(l.map((x) => oled ? x.serie.replace(/^OLED /, "") : x.serie))].sort();
  return `${l.length} paire${l.length > 1 ? "s" : ""} de TV ${oled ? "OLED " : ""}${liste(marques)} (série${series.length > 1 ? "s" : ""} ${liste(series)})`;
};
export const paires = () => {
  const l = pairesTv(), g = new Map<string, PaireTv[]>();
  for (const x of l) { const k = `${x.ancien.y}|${x.nouveau.y}`; g.set(k, [...(g.get(k) ?? []), x]); }
  const groupes: GroupePaires[] = [...g].map(([k, m]) => { const [a0, a1] = k.split("|").map(Number); return { a0, a1, l: m, n: m.length, mediane: med(m.map((x) => x.ecart)), texte: decrire(m) }; }).sort((a, b) => b.a1 - a.a1 || b.n - a.n);
  // Le chiffre principal : le groupe le plus récent ; publié seulement avec PAIRES_MIN paires au moins.
  const p = groupes[0] ?? null;
  return { l, n: l.length, groupes, principal: p, ok: !!p && p.n >= PAIRES_MIN };
};
// Part du rayon au plus bas relevé aujourd'hui, et gammes de l'année contre l'année d'avant en stock (année lue dans le nom).
export function rayonTv() {
  const ps = byCategory("televiseurs"), c = chiffres(ps), st = ps.filter((p) => best(p).stock), y = Math.max(0, ...ps.map((p) => annee(p.name) ?? 0));
  return { ...c, an: y, deLAnnee: st.filter((p) => annee(p.name) === y).length, avant: st.filter((p) => annee(p.name) === y - 1).length, jour: ps.map((p) => p.lastSeen).sort().at(-1) ?? "" };
}
// Membres d'une fille du silo (taille, marque, OLED) en stock.
export const tvDe = (f: Family) => members(f).filter(inStock);
