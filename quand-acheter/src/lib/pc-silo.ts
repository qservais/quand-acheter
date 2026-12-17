// Silo « PC portables » (docs/seo/2026-12-17-silo-pc-portables.md) : la page mère /meilleur-moment-pour-acheter/ordinateurs-portables/
// et ses filles /quand-acheter/{famille}/ (config/families.mjs), chiffres calculés à chaque publication. Aucune date ni année écrite ici.
// Les MacBook relèvent du silo Apple : pas de bloc sur leur page, un lien depuis la mère seulement.
import { offreFiable } from "./prix-fiable";
import { inStock, live, MONTHS, type Product } from "./data";
import { best } from "./offers";
import { chefs, uniques } from "./variantes";
import { families, type Family } from "./families";
import { tranches } from "./tranches";
import { stats30, type Stats30 } from "./soldes-silo";
import type { Remise } from "./soldes";
export const RAYON = "ordinateurs-portables";
const APPLE = new Set(["macbook"]);
export const estFille = (f: Family) => f.cat === RAYON && !APPLE.has(f.slug);
export const filles = () => families.filter(estFille);
export const macbook = () => families.find((f) => f.slug === "macbook");
const iso = (d: Date) => d.toISOString().slice(0, 10);
const jours = (p: Product) => new Set(p.history.map((h) => h.d)).size;
const med = (l: number[]) => { const a = l.toSorted((x, y) => x - y), k = a.length >> 1; return a.length ? (a.length % 2 ? a[k] : (a[k - 1] + a[k]) / 2) : null; };
// Relevés propres au magasin de la fiche, en stock (pas les prix d'archive) : la comparaison se fait toujours dans le même magasin.
const propres = (p: Product, de: string, a: string) => p.history.filter((h) => !h.a && h.s && h.d >= de && h.d <= a);
const finMois = (y: number, m: number) => iso(new Date(Date.UTC(y, m, 0)));
// Bandes de prix : les bornes des pages « meilleur … entre a et b € » du rayon (lib/tranches), pour relier chaque barre à sa page.
export type Bande = { a: number; b: number; n: number; path?: string };
const bornes = () => { const t = tranches().filter((x) => x.cat === RAYON), l = [...new Set(t.flatMap((x) => [x.a, x.b]))].sort((a, b) => a - b); return l.length > 1 ? l : [500, 1000, 1500]; };
export const bandes = (prix: number[]): Bande[] => { const b = bornes(), t = tranches().filter((x) => x.cat === RAYON && x.ok), l = [0, ...b, Infinity];
  return l.slice(1).map((hi, i) => ({ a: l[i], b: hi, n: prix.filter((x) => x >= l[i] && x < hi).length, path: t.find((x) => x.a === l[i] && x.b === hi)?.path })); };
// Depuis le dernier mois favorable terminé (meilleurs mois de la famille ou du rayon) : plus bas relevé ce mois-là contre le prix du jour, même magasin.
// Un modèle compté une fois. debut : premier jour relevé dans ce mois (souvent la fin du mois : la plupart des relevés quotidiens commencent fin novembre 2026).
export type Depuis = { mois: number; an: number; debut: string; fin: string; jour: string; n: number; moins: number; egal: number; plus: number; mediane: number | null; ok: boolean };
export function depuisMois(ps: Product[], favoris: number[], min: number, now = new Date()): Depuis | null {
  let y = now.getUTCFullYear(), m = now.getUTCMonth() + 1;
  for (let i = 0; i < 12; i++) { m--; if (m < 1) { m = 12; y--; } if (favoris.includes(m)) break; }
  if (!favoris.includes(m)) return null;
  const de = `${y}-${String(m).padStart(2, "0")}-01`, a = finMois(y, m);
  const l = uniques(ps.flatMap((p) => { const cur = p.history.at(-1)!, d = propres(p, de, a); return cur.s && !cur.a && cur.d > a && d.length ? [{ id: p.id, lo: Math.min(...d.map((h) => h.p)), cur: cur.p, d0: d[0].d, j: cur.d }] : []; }));
  const e = l.map((x) => x.cur / x.lo - 1);
  return { mois: m, an: y, debut: l.map((x) => x.d0).sort()[0] ?? de, fin: a, jour: l.map((x) => x.j).sort().at(-1) ?? "", n: l.length, moins: e.filter((x) => x <= -0.01).length, egal: e.filter((x) => x > -0.01 && x < 0.01).length,
    plus: e.filter((x) => x >= 0.01).length, mediane: med(e), ok: l.length >= min };
}
// Rentrée (juillet-août) contre novembre, la dernière année où les deux sont terminés : plus bas relevé de chaque période, même magasin.
// En dessous de RN_MIN modèles relevés dans les deux périodes, pas de chiffre : la page donne le nombre et la date où la comparaison sera faite.
export const RN_MIN = 20;
export function rentreeNovembre(ps: Product[], now = new Date()) {
  const t = iso(now), y = `${now.getUTCFullYear()}-11-30` < t ? now.getUTCFullYear() : now.getUTCFullYear() - 1;
  const l = uniques(ps.flatMap((p) => { const r = propres(p, `${y}-07-01`, `${y}-08-31`), n = propres(p, `${y}-11-01`, `${y}-11-30`); return r.length && n.length ? [{ id: p.id, r: Math.min(...r.map((h) => h.p)), n: Math.min(...n.map((h) => h.p)) }] : []; }));
  const e = l.map((x) => x.n / x.r - 1);
  return { an: y, n: l.length, novembre: e.filter((x) => x <= -0.01).length, rentree: e.filter((x) => x >= 0.01).length, mediane: med(e), ok: l.length >= RN_MIN };
}
// Chiffres d'une liste de fiches (le rayon, une famille) : modèles uniques, prix du jour d'un modèle (sa version en stock la moins chère, tous magasins),
// bandes de prix, chiffres des 30 jours (lib/soldes-silo, stats30 : fiches en stock suivies depuis 14 jours) et une vraie baisse d'au moins 3 % pour la courbe.
export type Chiffres = { modeles: number; stock: number; min: number | null; mediane: number | null; prix: number[]; bandes: Bande[]; s30: Stats30; exemple: Remise | null };
export function chiffres(ps: Product[]): Chiffres {
  const cartes = chefs(ps).filter((p) => best(p).stock), prix = cartes.filter((p) => offreFiable(p)).map((p) => best(p).price).sort((a, b) => a - b), s30 = stats30(ps.filter((p) => inStock(p) && jours(p) >= 14));
  const exemple = s30.top.find((x) => x.off >= 0.03 && !x.p.v.fakePromo) ?? null;
  return { modeles: uniques(ps).length, stock: cartes.length, min: prix[0] ?? null, mediane: med(prix), prix, bandes: bandes(prix), s30, exemple };
}
let r0: Chiffres | null = null;
export const duRayon = () => live().filter((p) => p.category === RAYON);
export const chiffresRayon = () => r0 ??= chiffres(duRayon());
const cf = new Map<string, Chiffres>();
export const chiffresFamille = (f: Family, ps: Product[]) => cf.get(f.slug) ?? cf.set(f.slug, chiffres(ps)).get(f.slug)!;
// Seuils d'affichage : chiffres des 30 jours dès 8 modèles suivis (comme les rayons des soldes), comparaison au mois favorable dès 20 modèles (mère) ou 10 (fille).
export const S30_MIN = 8, DEP_MERE = 20, DEP_FILLE = 10;
export const nomMois = (m: number) => MONTHS[m - 1];
