// Silo « smartphones » (docs/seo/2026-12-17-silo-smartphones.md) : page mère /meilleur-moment-pour-acheter/smartphones/ et ses filles par marque
// (/quand-acheter/{slug}/, config/families.mjs). Tout est calculé sur les prix relevés : aucun chiffre ni aucune date écrits ici.
// iPhone et Galaxy S appartiennent à leurs propres silos : la mère les lie, rien de plus.
import { FAMILIES } from "../../config/families.mjs";
import { PAS_EN_FRANCE } from "../../config/merchants.mjs";
import { byCategory, inStock, type Product } from "./data";
import { members, type Family } from "./families";
import { ancienne, lignees, modele, nomModele, type Lignee } from "./facings/tech/gen";
import { remise } from "./soldes";
export const CAT = "smartphones";
// Filles du silo, dans l'ordre des liens.
export const FILLES = ["google-pixel", "samsung-galaxy-a", "xiaomi"];
export const estFille = (slug: string) => FILLES.includes(slug);
// Marque lue dans le nom (bol ne la donne pas toujours) : Redmi et Poco sont des gammes Xiaomi.
const MARQUES: [string, RegExp][] = [["Apple", /\biphone\b/i], ["Samsung", /\bgalaxy\b|\bsamsung\b/i], ["Google", /\bpixel\b/i], ["Xiaomi", /\bxiaomi\b|\bredmi\b|\bpoco\b/i], ["OnePlus", /\boneplus\b/i],
  ["Motorola", /\bmotorola\b|\bmoto g/i], ["Oppo", /\boppo\b/i], ["Nothing", /\bnothing\b|\bcmf\b/i], ["Fairphone", /\bfairphone\b/i], ["Honor", /\bhonor\b/i]];
export const marque = (p: Product) => MARQUES.find(([, r]) => r.test(p.name) || r.test(p.brand ?? ""))?.[0] ?? null;
// Un modèle, quel que soit le magasin : « Samsung Galaxy A57 » (bol) et « Galaxy A57 » (Coolblue) comptent une fois.
const cleModele = (p: Product) => modele(p).toLowerCase().replace(/^(apple|samsung|google|xiaomi|motorola|oppo|nothing|oneplus|fairphone|honor)\s+/, "");
const jours = (p: Product) => new Set(p.history.map((h) => h.d)).size;
const med = (l: number[]) => { const a = l.toSorted((x, y) => x - y), k = a.length >> 1; return a.length ? (a.length % 2 ? a[k] : (a[k - 1] + a[k]) / 2) : null; };
// État du prix, un modèle compté une fois : sa fiche en stock la moins chère parmi celles suivies depuis au moins 14 jours, comparée au plus bas des 30 jours
// précédents (lib/soldes, remise). sous : au moins 1 % sous ce plus bas ; apresBaisse : à ce plus bas, après un prix plus haut ; stables : prix inchangé (0,5 % près) ;
// dessus : plus cher que ce plus bas. depuis : début médian de la fenêtre (la plupart des relevés quotidiens commencent fin novembre 2026).
export type Etat = { modeles: number; suivis: number; sous: number; apresBaisse: number; stables: number; dessus: number; depuis: string; jour: string };
export function etat(ps: Product[]): Etat {
  const g = Map.groupBy(ps.filter(inStock), cleModele), deps: string[] = [], jrs: string[] = []; let sous = 0, apresBaisse = 0, stables = 0, dessus = 0;
  for (const l of g.values()) {
    const f = l.filter((p) => jours(p) >= 14).toSorted((a, b) => a.history.at(-1)!.p - b.history.at(-1)!.p)[0], r = f && remise(f); if (!r) continue;
    deps.push(r.depuis); jrs.push(f.history.at(-1)!.d);
    const haut = Math.max(...f.history.filter((h) => h.d >= r.depuis).map((h) => h.p));
    if (r.off >= 0.01) sous++; else if (r.off > -0.005) { if (haut <= r.bas * 1.005) stables++; else apresBaisse++; } else dessus++;
  }
  return { modeles: g.size, suivis: deps.length, sous, apresBaisse, stables, dessus, depuis: deps.sort()[deps.length >> 1] ?? "", jour: jrs.sort().at(-1) ?? "" };
}
// Fille ouverte aux moteurs : au moins 5 modèles en stock, dont 3 suivis depuis 14 jours (sinon pas de donnée propre à la page : noindex, hors plan du site).
export const FILLE_MODELES = 5, FILLE_SUIVIS = 3;
const assez = (ps: Product[]) => { const e = etat(ps); return e.modeles >= FILLE_MODELES && e.suivis >= FILLE_SUIVIS; };
const famille = (slug: string) => (FAMILIES as unknown as Family[]).find((f) => f.slug === slug);
const okCache = new Map<string, boolean>();
// Vrai pour toute page qui n'est pas une fille du silo (rien à décider ici).
export const filleOk = (slug: string) => { if (!estFille(slug)) return true; if (!okCache.has(slug)) { const f = famille(slug); okCache.set(slug, !!f && assez(members(f))); } return okCache.get(slug)!; };
// Variante France (lib/france, versFr) : même seuil sur les seules fiches livrables en France (bol n'y existe pas).
export const filleOuverteFr = (slug: string) => { if (!estFille(slug)) return true; const f = famille(slug); return !!f && assez(members(f).filter((p) => !PAS_EN_FRANCE.has(p.merchant))); };
// Frise des générations (lib/facings/tech/gen, lignees) : génération d'avant et plus récente, au plus bas prix en stock, à stockage égal.
// Une lignée par modèle le plus récent (bol et Coolblue nomment parfois le même modèle différemment : on garde la mieux fournie, lignees les trie ainsi). Restreinte aux fiches données, si besoin.
export function generations(ps?: Product[]): Lignee[] {
  const slugs = ps && new Set(ps.map((p) => p.slug)), vus = new Set<string>();
  return lignees(CAT, 99).filter((l) => !slugs || l.noeuds.every((n) => slugs.has(n.slug)))
    .filter((l) => { const k = l.noeuds.at(-1)!.nom.toLowerCase().replace(/^(apple|samsung|google|xiaomi|motorola|oppo)\s+/, ""); return !vus.has(k) && !!vus.add(k); });
}
// Écart entre la génération d'avant et la plus récente, en part du prix de la plus récente, à stockage égal (positif : l'ancienne coûte moins).
export const ecarts = (ls: Lignee[]) => ls.flatMap((l) => { const a = l.noeuds.at(-2), n = l.noeuds.at(-1)!; return a && a.moins != null && n.prix > 0 ? [{ l, nom: a.nom, neuf: n.nom, moins: a.moins, part: a.moins / n.prix }] : []; });
// Décote mesurée de la génération précédente : modèles dont un successeur est suivi, en stock, avec au moins 90 jours entre le premier prix connu
// (relevé, ou retrouvé dans les archives publiques : a) et le prix du jour. Un modèle compté une fois : sa fiche à l'historique le plus long.
export type Decote = { p: Product; nom: string; de: number; le: string; archive: boolean; prix: number; jour: string; ch: number };
export const DECOTE_JOURS = 90;
export function decotes(ps: Product[]): Decote[] {
  const g = Map.groupBy(ps.filter((p) => inStock(p) && ancienne(p)), cleModele), out: Decote[] = [];
  for (const l of g.values()) {
    const p = l.toSorted((a, b) => Date.parse(a.history[0].d) - Date.parse(b.history[0].d))[0], h0 = p.history[0], h1 = p.history.at(-1)!;
    if (Date.parse(h1.d) - Date.parse(h0.d) < DECOTE_JOURS * 864e5) continue;
    out.push({ p, nom: nomModele(p), de: h0.p, le: h0.d, archive: !!h0.a, prix: h1.p, jour: h1.d, ch: h1.p / h0.p - 1 });
  }
  return out.sort((a, b) => a.ch - b.ch);
}
// La page mère : chiffres de tout le rayon, puis par marque (au moins 5 modèles suivis depuis 14 jours).
// « Quelle marque baisse le plus vite » : seulement si au moins 3 marques ont chacune au moins 3 modèles à décote mesurée ; sinon pas de classement.
export const MARQUE_SUIVIS = 5, VITESSE_MARQUES = 3, VITESSE_MODELES = 3;
export type LigneMarque = { marque: string; e: Etat; ecart: number | null; paires: number; decote: number | null; mesures: number };
let mere: { e: Etat; gens: Lignee[]; ecart: number | null; gainMax: number; marques: LigneMarque[]; vitesse: boolean; decotes: Decote[] } | null = null;
export const donneesMere = () => mere ??= (() => {
  const ps = byCategory(CAT), gens = generations(), ec = ecarts(gens), by = Map.groupBy(ps, (p) => marque(p) ?? "");
  const marques = [...by].filter(([m]) => m).map(([m, l]): LigneMarque => { const e = etat(l), slugs = new Set(l.map((p) => p.slug)), ecm = ec.filter((x) => x.l.noeuds.every((n) => slugs.has(n.slug))), d = decotes(l);
    return { marque: m, e, ecart: med(ecm.map((x) => x.part)), paires: ecm.length, decote: med(d.map((x) => x.ch)), mesures: d.length }; })
    .filter((x) => x.e.suivis >= MARQUE_SUIVIS).sort((a, b) => b.e.suivis - a.e.suivis);
  return { e: etat(ps.filter((p) => marque(p))), gens, ecart: med(ec.map((x) => x.part)), gainMax: Math.max(0, ...ec.map((x) => x.moins)), marques, decotes: decotes(ps),
    vitesse: marques.filter((x) => x.mesures >= VITESSE_MODELES).length >= VITESSE_MARQUES };
})();
// Une fille : ses chiffres, sa frise et sa décote, sur ses seules fiches.
export const donneesFille = (f: Family) => { const ps = members(f), gens = generations(ps), ec = ecarts(gens);
  return { e: etat(ps), gens, ecart: med(ec.map((x) => x.part)), paires: ec.length, decotes: decotes(ps) }; };
