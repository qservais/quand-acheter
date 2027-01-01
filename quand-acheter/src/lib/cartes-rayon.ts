// Cartes d'un rayon (un modèle par carte), dans l'ordre de sa page : commun à la page et à la suite chargée par les filtres (/api/rayon-suite/).
import { byCategory, inStock, withVerdict } from "./data";
import { best } from "./offers";
import { basTous } from "./offers";
import { puceTexte } from "./facings/electro/rayons";
import { chefs, groupe } from "./variantes";
import { marqueDe } from "./marque";
import { facing, etiquettes } from "./facings";
import { enListe } from "../../config/types-produit.mjs";
import type { Suite } from "@/components/Sort";
// Cartes écrites dans la page ; au-delà, elles arrivent quand on trie, filtre ou continue la liste.
export const DANS_LA_PAGE = 240;
const ORDRE = { good: 0, ok: 1, wait: 2, none: 3 } as const;
export function cartesRayon(cat: string) {
  const ps = byCategory(cat).map(withVerdict), rang = facing(cat)?.rang;
  // Cartes avec photo d'abord (photos Costway bloquées hors de leur site).
  ps.sort(rang ? (a, b) => Number(!a.image) - Number(!b.image) || rang(a) - rang(b) : (a, b) => Number(!a.image) - Number(!b.image) || Number(inStock(b)) - Number(inStock(a)) || ORDRE[a.v.tone] - ORDRE[b.v.tone]);
  // Sans ordre propre au rayon : photo, stock, puis l'avis de la version montrée (« Bon moment d'abord », comme l'annonce le tri).
  const cartes = rang ? chefs(ps, rang) : chefs(ps).toSorted((a, b) => Number(!a.image) - Number(!b.image) || Number(best(b).stock) - Number(best(a).stock) || ORDRE[a.v.tone] - ORDRE[b.v.tone]);
  return { ps, cartes };
}
// Trois de plus : les « Bon moment » remontés en tête de grille décalent la coupe. Le navigateur écarte ceux que la page montre déjà.
export function suiteRayon(cat: string): Suite[] {
  const f = facing(cat);
  return cartesRayon(cat).cartes.slice(DANS_LA_PAGE - 3).map((p): Suite => { const o = best(p), g = groupe(p), prix = o.stock ? o.price : p.v.current, { type, nom } = enListe(g ? g.base : p.name, cat), min = basTous(p);
    // Même preuve que ProductCard : le plus bas relevé seulement s'il est sous le prix affiché ; sinon « au plus bas » (-1) ou « stable » (0).
    const bas = Math.round(min * 100) < Math.round(prix * 100) ? min : p.history.every((h) => Math.abs(h.p / prix - 1) < 0.01) ? 0 : -1;
    return [p.slug, nom, (p.image ?? "").replace("/500x500/", "/300x300/"), prix, marqueDe(p), !o.stock ? 0 : p.v.label === "Prix à confirmer" ? 2 : 1, Math.round((p.v.current / Math.max(...p.history.map((h) => h.p)) - 1) * 1000), f?.reperes ? etiquettes(f, cat, p) : "", o.stock ? o.name : "", g ? g.list.length : 1, bas, nom === p.name ? "" : p.name, type, puceTexte(p)]; });
}
