// Univers Cuisine (/cuisine/) : les rayons de cuisine rangés par usage, pas par type d'appareil. Un usage sans assez de produits en stock disparaît (variante France).
import { byCategory, category, deal, inStock, type Category } from "./data";
import { kind, off, order, price, solo, type Item } from "./collections";
import { withVerdict } from "./data";
import { families, type Family } from "./families";
import { fromFamily, type Model } from "./models";
import { duels, ready } from "./versus";
import { GUIDES } from "./guides";
export const RACINE = "/cuisine/";
const USAGES: { id: string; nom: string; mot: string; ton: number; cats: string[] }[] = [
  { id: "cafe", nom: "Café et petit-déjeuner", mot: "Machines à café, bouilloires, grille-pain et presse-agrumes.", ton: 6, cats: ["machines-a-cafe", "cafetieres", "bouilloires", "grille-pain", "presse-agrumes", "machines-eau-petillante"] },
  { id: "patisserie", nom: "Pâtisserie et pain", mot: "Robots pâtissiers, machines à pain, sorbetières et balances.", ton: 4, cats: ["robots-patissiers", "machines-a-pain", "sorbetieres", "crepieres-gaufriers", "balances-cuisine"] },
  { id: "cuisson", nom: "Cuisson rapide", mot: "Friteuses à air, micro-ondes, cuiseurs et grills.", ton: 1, cats: ["friteuses-air", "micro-ondes", "cuiseurs", "grills"] },
  { id: "preparation", nom: "Couper, mixer, mélanger", mot: "Robots multifonctions, blenders, mixeurs et trancheuses.", ton: 2, cats: ["robots-cuisine", "blenders", "mixeurs", "trancheuses"] },
  { id: "encastrer", nom: "Fours, taques et hottes", mot: "Les gros appareils de cuisson, à poser ou à encastrer.", ton: 0, cats: ["fours", "taques", "cuisinieres", "hottes"] },
  { id: "froid", nom: "Froid et vaisselle", mot: "Réfrigérateurs, congélateurs, lave-vaisselle et caves à vin.", ton: 3, cats: ["refrigerateurs", "congelateurs", "lave-vaisselle", "caves-a-vin"] },
  { id: "ustensiles", nom: "Poêles, casseroles et rangement", mot: "De quoi cuisiner, et où le ranger.", ton: 5, cats: ["poeles-casseroles", "dessertes", "filtres-a-eau"] },
];
export const RAYONS_CUISINE = new Set(USAGES.flatMap((u) => u.cats));
export type Usage = { id: string; nom: string; mot: string; ton: number; cats: Category[]; items: Item[] };
// Quatre photos de rayons différents tant que possible, sans reprendre un produit déjà montré.
export const vitrine = (l: Item[], vus: Set<string>, n = 4) => {
  const ok = l.filter((p) => p.image && !vus.has(p.id)), out: Item[] = [], cats = new Set<string>();
  for (const p of ok) if (out.length < n && !cats.has(p.category)) { cats.add(p.category); out.push(p); }
  for (const p of ok) if (out.length < n && !out.includes(p)) out.push(p);
  out.forEach((p) => vus.add(p.id)); return out;
};
let memo: { usages: Usage[]; tous: Item[] } | null = null;
export const cuisine = () => memo ??= (() => {
  const usages = USAGES.map((u) => { const cats = u.cats.map((x) => category(x)).filter((c): c is Category => !!c && byCategory(c.slug).some(inStock));
    return { ...u, cats, items: solo(cats.flatMap((c) => byCategory(c.slug).filter(inStock).map(withVerdict)).sort(order)) }; }).filter((u) => u.items.filter((p) => p.image).length >= 4);
  return { usages, tous: usages.flatMap((u) => u.items) };
})();
// Vraies promos de cuisine : sous leur prix habituel, au plus deux par rayon et de marques différentes (pas deux couleurs du même modèle). Le prix barré est ce prix habituel (médiane des relevés), jamais celui du marchand.
export const promos = (n = 8) => { const k = new Map<string, number>();
  return cuisine().tous.filter((p) => p.image && off(p) >= 0.05).sort((a, b) => off(b) - off(a)).filter((p) => { const c = `${p.category}|${p.brand}`; if (k.has(c)) return false; k.set(c, 1); const x = (k.get(p.category) ?? 0) + 1; k.set(p.category, x); return x <= 2; }).slice(0, n).map((p) => ({ p, avant: deal(p, 2)!.median, prix: price(p), off: off(p) })); };
// Gammes connues des rayons de cuisine (config/families.mjs), avec leur prix d'entrée du jour.
// Deux gammes ne montrent jamais la même photo (une Nespresso De’Longhi est dans les deux).
export const gammes = () => { const vues = new Set<string>();
  return families.filter((f) => RAYONS_CUISINE.has(f.cat)).flatMap((f: Family): { f: Family; m: Model; image: string }[] => { const m = fromFamily(f); if (!m?.on) return [];
    const image = [m.lead, ...m.list].map((p) => p.image).find((x): x is string => !!x && !vues.has(x)); if (!image) return []; vues.add(image); return [{ f, m, image }]; }); };
export const duelsCuisine = () => duels().filter((d) => RAYONS_CUISINE.has(d.a.cat) && ready(d)).sort((a, b) => Number(b.kind === "marques") - Number(a.kind === "marques")).slice(0, 6);
export const guidesCuisine = () => GUIDES.filter((g) => g.cat && RAYONS_CUISINE.has(g.cat));
export const marquesCuisine = () => kind("marque").map((m) => ({ m, n: m.items.filter((p) => RAYONS_CUISINE.has(p.category)).length })).filter((x) => x.n >= 12 && x.n >= x.m.items.length / 2).sort((a, b) => b.n - a.n).slice(0, 12).map((x) => x.m);
export const ok = () => cuisine().usages.length >= 3;
