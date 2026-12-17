// Silo « smartphones » (docs/seo/2026-12-17-silo-smartphones.md) : page mère /meilleur-moment-pour-acheter/smartphones/ et ses filles par marque
// (/quand-acheter/{slug}/, config/families.mjs). Tout est calculé sur les prix relevés : aucun chiffre ni aucune date écrits ici.
// iPhone et Galaxy S appartiennent à leurs propres silos : la mère les lie, rien de plus.
// Une seule source de prix dans ces blocs : le prix relevé sur la fiche elle-même (historique), en stock, sur une fiche vue au moins 7 jours.
// Jamais l'offre d'un autre magasin posée sur la fiche (lib/offers, own: false) ni une offre isolée toute neuve : ni prix, ni écart, ni conclusion.
import { FAMILIES } from "../../config/families.mjs";
import { PAS_EN_FRANCE } from "../../config/merchants.mjs";
import { byCategory, inStock, merchant, type Product } from "./data";
import { best } from "./offers";
import { members, type Family } from "./families";
import { modele, nomModele, type Lignee, type Noeud } from "./facings/tech/gen";
import { capacite, go } from "./facings/tech/lire";
import { remise } from "./soldes";
import { BAISSE, frais } from "./prix-fiable";
export const CAT = "smartphones";
// Filles du silo, dans l'ordre des liens.
export const FILLES = ["google-pixel", "samsung-galaxy-a", "xiaomi"];
export const estFille = (slug: string) => FILLES.includes(slug);
// Marque lue dans le nom (bol ne la donne pas toujours) : Redmi et Poco sont des gammes Xiaomi.
const MARQUES: [string, RegExp][] = [["Apple", /\biphone\b/i], ["Samsung", /\bgalaxy\b|\bsamsung\b/i], ["Google", /\bpixel\b/i], ["Xiaomi", /\bxiaomi\b|\bredmi\b|\bpoco\b/i], ["OnePlus", /\boneplus\b/i],
  ["Motorola", /\bmotorola\b|\bmoto g/i], ["Oppo", /\boppo\b/i], ["Nothing", /\bnothing\b|\bcmf\b/i], ["Fairphone", /\bfairphone\b/i], ["Honor", /\bhonor\b/i]];
export const marque = (p: Product) => MARQUES.find(([, r]) => r.test(p.name) || r.test(p.brand ?? ""))?.[0] ?? null;
// Un modèle, quel que soit le magasin et sa façon d'écrire le nom : sans marque, sans ce qui suit une virgule, sans taille d'écran, double SIM,
// version d'Android, mémoire vive ni référence constructeur. « Galaxy Z Fold8 » (bol) et « Galaxy Z Fold 8 » (Coolblue) : même clé (espaces retirés).
export const nomCle = (p: Product) => modele(p).toLowerCase().replace(/^(apple|samsung|google|xiaomi|motorola|oppo|nothing|oneplus|fairphone|honor)\s+/, "")
  .replace(/\s\d+(?:[.,]\d+)?\s?cm\b.*$/, "").replace(/,.*$/, "").replace(/\b(?:dual|double)\s?sim\b.*$/, "").replace(/\bandroid\s?\d+(?:\.\d+)?/, "").replace(/\b\d+\s?\/\s?\d*.*$/, "")
  .replace(/\s(?:64|128|256|512)\b.*$/, "").replace(/\b\d+\s?(?:g|gb|go)\b(?:\s?ram)?/g, "").replace(/\b(?:sm-)?[a-z]\d{3}[a-z/]*(?=\s|$)/g, "").replace(/\s+/g, " ").trim();
// Clé d'index : la marque, puis le nom sans espaces (« Xiaomi 17 » et « OnePlus 17 » ne se confondent pas).
const cle = (k: string) => k.replace(/\s+/g, "");
// « Samsung S26 » (bol) et « Galaxy S26 » : « galaxy » n’entre pas dans la clé.
const cleDe = (p: Product) => `${marque(p)}|${cle(nomCle(p).replace(/^galaxy\s+/, ""))}`;
const ownJours = (p: Product) => new Set(p.history.filter((h) => !h.a).map((h) => h.d)).size;
// Prix fiable d'une fiche : son dernier prix relevé, en stock, vu dans les deux jours du dernier relevé (lib/prix-fiable, frais), après au moins 7 jours de relevés ; sinon aucun.
export const prix = (p: Product) => inStock(p) && frais(p) && ownJours(p) >= 7 ? p.history.at(-1)!.p : null;
// Gabarit des pages « Quand acheter » (prix d'accroche du titre, moins chers, tableau) pour une fille du silo : une fiche n'y entre que si son offre
// affichée est la sienne (pas celle d'un autre vendeur posée sur la fiche) avec un prix fiable, ou si elle est indisponible partout.
export const ligneFiable = (p: Product) => { const o = best(p); return !o.stock || (o.own && prix(p) != null); };
const med = (l: number[]) => { const a = l.toSorted((x, y) => x - y), k = a.length >> 1; return a.length ? (a.length % 2 ? a[k] : (a[k - 1] + a[k]) / 2) : null; };
// Index des modèles du rayon (clé sans espaces) et génération suivante : même nom avec le numéro suivant (n+1, sinon n+2), suivi sur le site.
let idx: Map<string, Product[]> | null = null;
const index = () => idx ??= Map.groupBy(byCategory(CAT).filter((p) => marque(p)), cleDe);
const GEN = /(?<=[a-z\s])(\d{1,2})(?=[a-z]?\b)/g;
function suivante(p: Product): string | null {
  const k = nomCle(p).replace(/^galaxy\s+/, ""); for (const m of k.matchAll(GEN)) for (const d of [1, 2]) { const x = `${marque(p)}|${cle(`${k.slice(0, m.index)}${Number(m[1]) + d}${k.slice(m.index! + m[1].length)}`)}`; if (index().has(x)) return x; }
  return null;
}
const aSuivante = (p: Product) => suivante(p) != null;
// Nom montré : sans ce qui suit une virgule (« iPhone 15 Pro, Super Retina OLED… »).
const nom = (p: Product) => nomModele(p).replace(/,.*$/, "");
// État du prix, un modèle compté une fois : sa fiche en stock la moins chère parmi celles suivies depuis au moins 14 jours, comparée au plus bas des 30 jours
// précédents (lib/soldes, remise). Au plus bas seulement après une vraie baisse (définition commune, lib/prix-fiable : au moins BAISSE sous le plus haut
// de nos relevés) : sous, au moins 1 % sous ce plus bas ; apresBaisse, à ce plus bas ; stables : à ce plus bas sans vraie baisse ; dessus : plus cher que ce plus bas. depuis : début médian de la fenêtre (la plupart des relevés quotidiens commencent fin novembre 2026).
export type Etat = { modeles: number; suivis: number; sous: number; apresBaisse: number; stables: number; dessus: number; depuis: string; jour: string };
export function etat(ps: Product[]): Etat {
  const g = Map.groupBy(ps.filter((p) => inStock(p) && frais(p) && marque(p)), cleDe), deps: string[] = [], jrs: string[] = []; let sous = 0, apresBaisse = 0, stables = 0, dessus = 0;
  for (const l of g.values()) {
    const f = l.filter((p) => ownJours(p) >= 14).toSorted((a, b) => a.history.at(-1)!.p - b.history.at(-1)!.p)[0], r = f && remise(f); if (!r) continue;
    deps.push(r.depuis); jrs.push(f.history.at(-1)!.d);
    const haut = Math.max(...f.history.filter((h) => !h.a).map((h) => h.p)), baisse = f.history.at(-1)!.p <= haut * (1 - BAISSE);
    if (r.off > -0.005) { if (!baisse) stables++; else if (r.off >= 0.01) sous++; else apresBaisse++; } else dessus++;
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
// Frise des générations : pour chaque modèle le plus récent suivi, ses deux générations d'avant au plus, au prix fiable le plus bas, à stockage égal
// (la plus petite capacité que toutes vendent à un prix fiable). Une génération sans prix fiable est retirée ; une lignée réduite à une génération aussi.
export function generations(ps?: Product[]): Lignee[] {
  const garde = ps && new Set(ps.map((p) => p.id)), apres = new Map<string, string>();
  for (const k of index().keys()) { const s = suivante(index().get(k)![0]); if (s) apres.set(k, s); }
  const suivis = new Set(apres.values()), out: Lignee[] = [];
  for (const k of [...apres.keys()].filter((x) => !suivis.has(x))) {
    const chaine = [k]; while (apres.has(chaine.at(-1)!)) chaine.push(apres.get(chaine.at(-1)!)!);
    const gens = chaine.map((x) => index().get(x)!.filter((p) => prix(p) != null && (!garde || garde.has(p.id)))).filter((l) => l.length).slice(-3);
    if (gens.length < 2) continue;
    const vs = gens.map((l) => new Set(l.map((p) => go(p.name, CAT)).filter((v): v is number => v != null))), v = [...vs[0]].filter((x) => vs.every((s) => s.has(x))).sort((a, b) => a - b)[0];
    const choix = gens.map((l) => (v == null ? l : l.filter((p) => go(p.name, CAT) === v)).toSorted((a, b) => prix(a)! - prix(b)!)[0]), neuf = prix(choix.at(-1)!)!;
    const noeuds = choix.map((p, i): Noeud => ({ nom: nom(p), prix: prix(p)!, slug: p.slug, neuf: i === choix.length - 1, moins: v != null && i < choix.length - 1 ? neuf - prix(p)! : null, v: (() => { const g = go(p.name, CAT); return g == null ? "" : capacite(g); })() }));
    out.push({ nom: noeuds.at(-1)!.nom, v: v == null ? "" : capacite(v), n: gens.flat().length, noeuds });
  }
  return out.sort((a, b) => b.n - a.n);
}
// Écart entre la génération d'avant et la plus récente, en part du prix de la plus récente, à stockage égal (positif : l'ancienne coûte moins).
export const ecarts = (ls: Lignee[]) => ls.flatMap((l) => { const a = l.noeuds.at(-2), n = l.noeuds.at(-1)!; return a && a.moins != null && n.prix > 0 ? [{ l, nom: a.nom, neuf: n.nom, moins: a.moins, part: a.moins / n.prix }] : []; });
// Décote mesurée de la génération précédente : modèles dont un successeur est suivi, avec un prix fiable et au moins 90 jours entre le premier prix connu
// de la même fiche (relevé, ou retrouvé dans les archives publiques : a) et son prix du jour. Un modèle compté une fois : sa fiche à l'historique le plus long.
export type Decote = { p: Product; nom: string; v: string; chez: string; de: number; le: string; archive: boolean; prix: number; jour: string; ch: number };
export const DECOTE_JOURS = 90;
export function decotes(ps: Product[]): Decote[] {
  const g = Map.groupBy(ps.filter((p) => marque(p) && prix(p) != null && aSuivante(p)), cleDe), out: Decote[] = [];
  for (const l of g.values()) {
    const p = l.toSorted((a, b) => Date.parse(a.history[0].d) - Date.parse(b.history[0].d))[0], h0 = p.history[0], h1 = p.history.at(-1)!;
    if (Date.parse(h1.d) - Date.parse(h0.d) < DECOTE_JOURS * 864e5) continue;
    out.push({ p, nom: nom(p), v: (() => { const g = go(p.name, CAT); return g == null ? "" : capacite(g); })(), chez: merchant(p.merchant).name, de: h0.p, le: h0.d, archive: !!h0.a, prix: h1.p, jour: h1.d, ch: h1.p / h0.p - 1 });
  }
  return out.sort((a, b) => a.ch - b.ch);
}
// La page mère : chiffres de tout le rayon, puis par marque (au moins 5 modèles suivis depuis 14 jours).
// « Quelle marque baisse le plus vite » : seulement si au moins 3 marques ont chacune au moins 3 modèles à décote mesurée ; sinon pas de classement.
export const MARQUE_SUIVIS = 5, VITESSE_MARQUES = 3, VITESSE_MODELES = 3;
// L'écart médian entre générations n'est écrit (description, réponse) qu'avec au moins 8 comparaisons.
export const ECART_MIN = 8;
export type LigneMarque = { marque: string; e: Etat; ecart: number | null; paires: number; decote: number | null; mesures: number };
let mere: { e: Etat; gens: Lignee[]; ecart: number | null; paires: number; marques: LigneMarque[]; vitesse: boolean; decotes: Decote[] } | null = null;
export const donneesMere = () => mere ??= (() => {
  const ps = byCategory(CAT), gens = generations(), ec = ecarts(gens), by = Map.groupBy(ps, (p) => marque(p) ?? "");
  const marques = [...by].filter(([m]) => m).map(([m, l]): LigneMarque => { const ids = new Set(l.map((p) => p.slug)), ecm = ec.filter((x) => x.l.noeuds.every((n) => ids.has(n.slug))), d = decotes(l);
    return { marque: m, e: etat(l), ecart: med(ecm.map((x) => x.part)), paires: ecm.length, decote: med(d.map((x) => x.ch)), mesures: d.length }; })
    .filter((x) => x.e.suivis >= MARQUE_SUIVIS).sort((a, b) => b.e.suivis - a.e.suivis);
  return { e: etat(ps), gens, ecart: med(ec.map((x) => x.part)), paires: ec.length, marques, decotes: decotes(ps),
    vitesse: marques.filter((x) => x.mesures >= VITESSE_MODELES).length >= VITESSE_MARQUES };
})();
// Une fille : ses chiffres, sa frise et sa décote, sur ses seules fiches.
export const donneesFille = (f: Family) => { const ps = members(f), gens = generations(ps), ec = ecarts(gens);
  return { e: etat(ps), gens, ecart: med(ec.map((x) => x.part)), paires: ec.length, decotes: decotes(ps) }; };
