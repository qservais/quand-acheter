// Tous les produits soldés du moment, tirés des relevés et des flux, sans liste à la main : pendant les soldes, chaque fiche dont le prix le moins cher
// en stock, chez n'importe quel magasin affilié, est au moins 5 % sous le plus bas du mois d'avant (lib/prix-regles, avantSoldes).
// Le prix de la fiche et celui d'un autre magasin posé sur elle comptent autant : un produit Coolblue peut vivre sur une fiche bol.
// Un prix à confirmer (lib/prix-fiable) n'y entre pas, sauf au prix annoncé par écrit par le marchand (config/soldes-annonces.mjs).
import { enCours } from "../../config/soldes-annonces.mjs";
import { live, stale, withVerdict } from "./data";
import { best, type Offer } from "./offers";
import { statutDe } from "./prix-fiable";
import { avantSoldes } from "./prix-regles";
import { remise, veilleSoldes, type Remise } from "./soldes";
import { uniques } from "./variantes";
export type Solde = Remise & { chez: string };
const SEUIL = 0.05;
let l: Solde[] | null = null;
export const soldes = (): Solde[] => l ??= (() => {
  const v = veilleSoldes(); if (!v) return [];
  const r: Solde[] = [];
  for (const p of live()) {
    if (!p.image || stale(p)) continue;
    const o = best(p); if (!o.stock || !o.url || statutDe(p, o).statut === "a-confirmer") continue;
    const x = o.own ? remise(p) : ailleurs(p, o, v); if (!x || x.off < SEUIL || x.p.v.fakePromo) continue;
    r.push({ ...x, chez: o.id, ...(o.own ? {} : { mag: o.name }) });
  }
  return uniques(r.sort((a, b) => b.off - a.off || a.prix - b.prix).map((x) => ({ ...x, id: x.p.id })));
})();
function ailleurs(p: Remise["p"] | Parameters<typeof withVerdict>[0], o: Offer, v: string): Remise | null {
  const h = (o.pts ?? []).filter((x) => !x[2]).map((x) => ({ d: x[0].slice(0, 10), p: x[1] })); if (h.at(-1)?.d !== o.date.slice(0, 10)) h.push({ d: o.date.slice(0, 10), p: o.price });
  const r = avantSoldes(h, v, true); return r && { p: withVerdict(p), ...r };
}
export const soldesChez = (id: string) => soldes().filter((x) => x.chez === id);
// Les plus parlants d'une liste : ceux que le marchand met lui-même en avant, puis les plus fortes remises, « max » par rayon au plus.
export function selection(s: Solde[], n: number, max = 2): Solde[] {
  const tete = new Set<string>(enCours(new Date().toISOString().slice(0, 10))), k = new Map<string, number>();
  return [...s].sort((a, b) => Number(tete.has(b.p.id)) - Number(tete.has(a.p.id)) || b.off - a.off)
    .filter((x) => { const c = (k.get(x.p.category) ?? 0) + 1; k.set(x.p.category, c); return tete.has(x.p.id) || c <= max; }).slice(0, n).sort((a, b) => b.off - a.off);
}
