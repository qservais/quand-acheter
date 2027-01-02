import path from "node:path";
import { lireJson } from "./lire-json";
import { offreFr } from "../../config/langues.mjs";
import { SELLERS } from "../../config/sellers.mjs";
import { estRemunere, lienRemunere } from "../../config/merchants.mjs";
import { moinsChere } from "./prix-actuel";
import { allProducts, anciens, buyUrl, indexable, inStock, merchant, stale, surCeSite, withVerdict, type Product } from "./data";
export type Pt = [string, number, 1?]; // 1 : ancien prix
export type Offer = { id: string; name: string; url: string; price: number; stock: boolean; store?: boolean; date: string; at?: string; own: boolean; aff: boolean; pts?: Pt[] };
type Raw = { u: string; n?: string; p: number; s: number; d: string; h?: [string, number][] };
let db: Record<string, Record<string, Raw>> | null = null;
const load = (): Record<string, Record<string, Raw>> => db ??= lireJson<{ offers?: Record<string, Record<string, Raw>> }>(path.join(process.cwd(), "data", "offers.json"), {}).offers ?? {};
// Règle unique des liens sortants (config/merchants.mjs, lienRemunere) : url = lien de suivi rémunéré, sinon "" (aucun lien, le prix reste en texte).
// Les offres des autres magasins non rémunérés ne sont pas montrées ; celle du magasin de la fiche reste (son prix fait l'historique), sans lien.
const lien = (id: string, u: string) => lienRemunere(id, u) ?? "";
const name = (id: string) => (SELLERS as { id: string; name: string }[]).find((s) => s.id === id)?.name ?? merchant(id)?.name ?? id;
// Offres récentes : les rémunérées d'abord (le bouton principal mène toujours à l'une d'elles quand il y en a), puis en stock d'abord, de la moins chère à la plus chère.
// Courbe d'un autre magasin : un point par date (notre relevé l'emporte sur l'archive du même jour), dans l'ordre des dates.
// L'ancien filtre comparait chaque point au précédent de la liste brute : une archive qui chevauchait nos relevés faisait revenir le trait en arrière.
const parDate = (l: Pt[]): Pt[] => [...new Map(l.map((x) => [x[0], x])).values()].sort((a, b) => a[0].localeCompare(b[0]));
const memo = new WeakMap<Product, Offer[]>();
export function offers(p: Product): Offer[] { let l = memo.get(p); if (!l) memo.set(p, l = calculer(p)); return [...l]; }
function calculer(p: Product): Offer[] {
  const u = buyUrl(p) ?? "", mine: Offer = { id: p.merchant, name: merchant(p.merchant).name, url: u, price: p.history.at(-1)!.p, stock: inStock(p) && !stale(p), date: p.lastSeen, at: p.seenAt, own: true, aff: !!u };
  const rest = Object.entries(load()[p.id] ?? {}).filter(([id, o]) => id !== p.merchant && Date.now() - Date.parse(o.d) < 8 * 864e5 && surCeSite(id) && estRemunere(id)).map(([id, o]): Offer => ({ id, name: name(id), url: lien(id, offreFr(o.u)), price: o.p, stock: o.s === 1, store: o.s === 2, date: o.d, own: false, aff: !!lien(id, o.u), pts: parDate([...anciens(`${p.id}|${id}`).map(([d, x]): Pt => [d, x, 1]), ...(o.h?.length ? o.h : [[o.d, o.p] as Pt])]) }));
  return [mine, ...rest.filter((o) => o.aff)].sort((a, b) => Number(b.aff) - Number(a.aff) || Number(b.stock) - Number(a.stock) || Number(!!b.store) - Number(!!a.store) || a.price - b.price || Number(b.own) - Number(a.own));
}
// Plus bas prix en stock chez un magasin suivi mais non montré (non rémunéré) : tant qu'il est sous nos offres, la fiche ne dit pas « le moins cher ».
export const prixCache = (p: Product): number | null => { const l = Object.entries(load()[p.id] ?? {}).filter(([id, o]) => Date.now() - Date.parse(o.d) < 8 * 864e5 && surCeSite(id) && o.s === 1 && !lien(id, o.u)).map(([, o]) => o.p); return l.length ? Math.min(...l) : null; };
// Meilleure offre : la moins chère en stock (lib/prix-actuel, moinsChere), pas la première de la liste. Le 23/12/2026, 279 fiches d'un magasin non rémunéré
// annonçaient « le moins cher » chez un partenaire plus cher, et 15 fiches en stock étaient dites « indisponibles ». Pour le bouton d'achat : offers(p)[0].
export const best = (p: Product) => moinsChere(offers(p));
// « Plus bas connu » à afficher à côté d'un prix du jour : jamais au-dessus de ce prix. Le prix du jour est la meilleure offre tous vendeurs, l'historique
// celui du seul magasin de la fiche : quand l'offre en stock passe sous cet historique, le plus bas connu est le prix du jour, à sa date (jour : true).
export const plusBas = (p: Product, o: Offer = best(p)): { p: number; d: string; jour: boolean } => { const lo = p.history.reduce((a, b) => (b.p < a.p ? b : a)); return o.stock && o.price < lo.p ? { p: o.price, d: o.date.slice(0, 10), jour: true } : { p: lo.p, d: lo.d, jour: false }; };
export const others = (p: Product) => Object.keys(load()[p.id] ?? {}).length;
export type Priced = ReturnType<typeof withVerdict>;
// Page utile aux moteurs : un vrai historique, ou au moins deux marchands à comparer.
export const listed = (p: Product) => indexable(p) || (!stale(p) && offers(p).filter((o) => o.stock).length > 1);
// Anciens prix relevés chez bol ; la courbe ne s'affiche qu'avec un prix en direct.
let bh: Record<string, { h: [string, number][] }> | null = null;
export const bolPts = (p: Product) => { bh ??= lireJson(path.join(process.cwd(), "data", "bol.json"), {}); return bh![p.id]?.h; };
// Courbe de chaque autre magasin affiché dans « Où l'acheter ».
// Plus bas relevé, tous magasins du graphique compris : la carte disait 589 € quand la fiche montrait 538 € chez un autre magasin.
export const basTous = (p: Product & { v: { minAll: number } }) => Math.min(p.v.minAll, ...shops(p).filter((x) => x.stock || (x as { store?: boolean }).store).flatMap((x) => x.pts.map((y) => y[1])));
export const shops = (p: Product) => { const l = offers(p).filter((o) => !o.own && o.pts).map((o) => ({ id: o.id, name: o.name, pts: o.pts!, d: o.date, stock: o.stock, store: o.store })); const v = p.avant; if (v && !l.some((x) => x.id === v.merchant)) l.push({ id: v.merchant, name: name(v.merchant), pts: v.history.map((h): Pt => (h.a ? [h.d, h.p, 1] : [h.d, h.p])), d: v.lastSeen, stock: false, store: undefined }); /* ancien magasin de la fiche (lib/reprise) */ return [...l, ...memeCode(p, new Set([p.merchant, ...l.map((x) => x.id)]))]; };
// Prix du marché : les fiches d'autres magasins qui portent le même code-barres (EAN). Courbes à part, au nom de leur magasin : jamais mêlées aux prix du marchand de la fiche.
let parCode: Map<string, Product[]> | null = null;
const code = (g: string | null) => (g && /^\d{8,14}$/.test(g) ? g.padStart(14, "0") : null);
export function memeCode(p: Product, deja = new Set([p.merchant])) {
  const g = code(p.gtin); if (!g) return [];
  parCode ??= (() => { const m = new Map<string, Product[]>(); for (const x of allProducts()) { const k = code(x.gtin); if (k) (m.get(k) ?? m.set(k, []).get(k)!).push(x); } return m; })();
  const vus = new Set(deja);
  return (parCode.get(g) ?? []).filter((x) => x.id !== p.id && !vus.has(x.merchant) && vus.add(x.merchant)).map((x) => ({ id: x.merchant, name: merchant(x.merchant).name, pts: x.history.filter((h, i, t) => i === 0 || h.p !== t[i - 1].p || i === t.length - 1).map((h): Pt => (h.a ? [h.d, h.p, 1] : [h.d, h.p])), d: x.lastSeen, stock: inStock(x) && !stale(x) }));
}
