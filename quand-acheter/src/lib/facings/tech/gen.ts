import { live, type Product } from "@/lib/data";
import { best } from "@/lib/offers";
import { offreFiable } from "@/lib/prix-fiable";
import { split } from "@/lib/title";
import { capacite, go, mm } from "./lire";
import { marqueDe } from "@/lib/marque";
// Générations : un modèle a un successeur quand le même nom, avec le numéro suivant (n+1 ou n+2), est suivi sur le site.
// Rien d'autre n'est supposé : ni date de sortie, ni modèle annoncé.
export const GEN_CATS = new Set(["smartphones", "tablettes", "montres-connectees"]);
const LIEN = /\s*\b(?:Wi-?Fi \+ (?:4G|5G|Cellular)|Wi-?Fi|Cellular|GPS|LTE|4G|5G)\b/gi;
// Le modèle sans ses versions : « iPhone 17 Pro », « Galaxy Watch 8 Classic ».
// Marque lue dans le nom quand le flux n'en donne pas (fiches bol) : sinon « Apple iPhone 17 Pro Max » de bol et « iPhone 17 Pro Max » de Coolblue faisaient deux modèles,
// et la génération d'avant s'affichait à 1 255 € quand bol la vendait 1 067 € (31/12/2026).
const marque = (p: Product) => p.brand ?? (marqueDe(p) || null);
export const modele = (p: Product) => split(p.name, marque(p)).base.replace(/\s*\((?:20\d\d)[^)]*\)/g, "").replace(/\s\d{1,2}(?:[.,]\d)? ?(?:pouces?\b|")/i, "").replace(LIEN, "").replace(/\s+/g, " ").trim();
// Le nom montré : la marque d'abord quand le modèle ne la dit pas (« Apple Watch Series 12 », « OnePlus Nord 5 »).
export const nomModele = (p: Product) => { const b = modele(p), m = (marque(p) ?? "").replace(/ Tech$/i, ""); return !m || b.toLowerCase().startsWith(m.toLowerCase().split(" ")[0]) || /^(iphone|ipad|galaxy|pixel|redmi|poco)\b/i.test(b) ? b : `${m} ${b}`; };
const GEN = /(?<![\d"])(?<=[a-z\s-])(\d{1,2})(?=[a-z]?\b)(?!\s?(?:"|pouces|mm|go|to|,\d))/g;
const cle = (p: Product) => `${p.category}|${(marque(p) ?? "").toLowerCase()}|${modele(p).toLowerCase()}`;
let idx: Map<string, Product[]> | null = null;
const index = () => idx ??= Map.groupBy(live().filter((p) => GEN_CATS.has(p.category)), cle);
// Le modèle voisin (suivant ou précédent) le plus proche, s'il est suivi.
function voisin(p: Product, sens: 1 | -1): string | null {
  if (!GEN_CATS.has(p.category)) return null;
  const b = modele(p).toLowerCase(), k0 = `${p.category}|${(marque(p) ?? "").toLowerCase()}|`;
  for (const m of b.matchAll(GEN)) { const n = Number(m[1]), i = m.index!;
    for (const d of [1, 2]) { const x = n + sens * d; if (x < 1) continue; const k = `${k0}${b.slice(0, i)}${x}${b.slice(i + m[1].length)}`; if (index().has(k)) return k; } }
  return null;
}
// Ce qui se compare d'une génération à l'autre : la capacité (téléphones, tablettes) ou la taille du boîtier (montres).
export const variante = (p: Product) => p.category === "montres-connectees" ? mm(p.name) : go(p.name, p.category);
export const nomVariante = (p: Product, v: number | null) => v == null ? "" : p.category === "montres-connectees" ? `${v} mm` : capacite(v);
const enStock = (l: Product[]) => l.filter((x) => best(x).stock);
const moinsCher = (l: Product[]) => l.toSorted((a, b) => Number(offreFiable(b)) - Number(offreFiable(a)) || best(a).price - best(b).price)[0]; // prix fiable d'abord, comme tous les « dès … » (lib/prix-fiable)
export type Autre = { nom: string; p: Product; prix: number; meme: boolean };
// Le modèle suivant (ou précédent) en stock, à variante égale si possible, au meilleur prix.
function autre(p: Product, sens: 1 | -1): Autre | null {
  const k = voisin(p, sens); if (!k) return null;
  const on = enStock(index().get(k)!), v = variante(p), same = v == null ? [] : on.filter((x) => variante(x) === v), q = moinsCher(same.length ? same : on);
  return q ? { nom: nomModele(q), p: q, prix: best(q).price, meme: same.length > 0 } : null;
}
export const suivant = (p: Product) => autre(p, 1);
export const precedent = (p: Product) => autre(p, -1);
export const ancienne = (p: Product) => voisin(p, 1) != null;
// Dernière génération suivie : une génération d'avant est suivie, aucune d'après.
export const recente = (p: Product) => voisin(p, 1) == null && voisin(p, -1) != null;
// Écart avec le successeur, à variante égale et tous deux en stock : positif quand l'ancienne génération coûte moins.
export const ecart = (p: Product) => { const s = suivant(p), b = best(p); return s?.meme && b.stock ? s.prix - b.price : null; };
// Les lignées d'un rayon, de la plus ancienne génération en stock à la plus récente.
export type Noeud = { nom: string; prix: number; slug: string; neuf: boolean; moins: number | null; v: string };
export type Lignee = { noeuds: Noeud[]; v: string; n: number; nom: string };
export function lignees(cat: string, max = 6): Lignee[] {
  const ks = [...index().keys()].filter((k) => k.startsWith(`${cat}|`)), apres = new Map<string, string>();
  for (const k of ks) { const s = voisin(index().get(k)![0], 1); if (s) apres.set(k, s); }
  const suivis = new Set(apres.values());
  return ks.filter((k) => apres.has(k) && !suivis.has(k)).map((k) => { const l = [k]; while (apres.has(l.at(-1)!)) l.push(apres.get(l.at(-1)!)!); return l; })
    .map((l) => l.map((k) => enStock(index().get(k)!)).filter((x) => x.length).slice(-3))
    .filter((l) => l.length > 1)
    .map((l): Lignee => {
      // La plus petite variante vendue par toutes les générations : on compare à capacité égale.
      const vs = l.map((x) => new Set(x.map(variante).filter((v): v is number => v != null))), v = [...vs[0]].filter((x) => vs.every((s) => s.has(x))).sort((a, b) => a - b)[0];
      const ps = l.map((x) => moinsCher(v == null ? x : x.filter((y) => variante(y) === v))), neuf = best(ps.at(-1)!).price;
      return { nom: nomModele(ps.at(-1)!), v: v == null ? "" : nomVariante(ps[0], v), n: l.flat().length,
        noeuds: ps.map((p, i) => ({ nom: nomModele(p), prix: best(p).price, slug: p.slug, neuf: i === ps.length - 1, moins: v != null && i < ps.length - 1 ? neuf - best(p).price : null, v: nomVariante(p, variante(p)) })) };
    })
    .sort((a, b) => b.n - a.n).slice(0, max);
}
