import { live, withVerdict, type Product } from "./data";
import { best } from "./offers";
import { marqueDe } from "./marque";
import { isolee, offreFiable } from "./prix-fiable";
import { ORDRE, chiffres, cle, jumelles, lire, unirCouleurs, type Axe, type Lu } from "./axes";
// Réunit les versions d'un même modèle : taille, écran, stockage, 4G, couleur, bracelet…
type V = { p: Product; l: Lu };
export type Groupe = { id: string; base: string; list: V[] };
const sig = (l: Lu) => ORDRE.map((a) => l.axes[a] ?? "").join("|");
let cache: Map<string, Groupe> | null = null;
function tout(): Map<string, Groupe> {
  if (cache) return cache;
  const g = new Map<string, V[]>(); for (const p of live()) { const l = lire(p.name, p.category), b = marqueDe(p), sans = b && l.base.toLowerCase().startsWith(`${b.toLowerCase()} `) ? l.base.slice(b.length + 1) : l.base, k = cle(p.category, b, { ...l, base: sans }); /* marque lue dans le nom (fiches bol sans marque) et retirée du modèle : une fiche bol rejoint les versions du même modèle */ g.set(k, [...(g.get(k) ?? []), { p, l }]); }
  cache = new Map(); let n = 0;
  for (const tous of g.values()) {
    if (tous[0].p.category === "smartphones") { const u = unirCouleurs(tous.map((x) => [x.l.axes.Couleur, x.p.merchant])); for (const x of tous) { const c = x.l.axes.Couleur; if (c && u[c]) x.l.axes.Couleur = u[c]; } }
    // Rien dans les noms ne les distingue : l'adresse bol sépare d'abord les vrais produits différents.
    const seule = tous.length > 1 && new Set(tous.map((x) => sig(x.l))).size < 2, parts = new Map<string, V[]>();
    for (const x of tous) { const c = seule ? chiffres(x.p.url) : ""; parts.set(c, [...(parts.get(c) ?? []), x]); }
    for (const list of parts.values()) {
    if (list.length < 2 || (seule && !jumelles(list.map(({ p }) => ({ name: p.name, price: p.history.at(-1)!.p, merchant: p.merchant }))))) continue;
    // Seule la couleur change et l'une n'en a pas : à prix très différents, ce sont sans doute deux modèles.
    const axes = ORDRE.filter((a) => new Set(list.map((x) => x.l.axes[a])).size > 1), ps = list.map((x) => x.p.history.at(-1)!.p);
    if (axes.length === 1 && axes[0] === "Couleur" && list.some((x) => !x.l.axes.Couleur) && Math.max(...ps) > Math.min(...ps) * 1.3) continue;
    const o: Groupe = { id: (n++).toString(36), base: list[0].l.base, list }; for (const x of list) cache.set(x.p.id, o);
    }
  }
  return cache;
}
export const groupe = (p: { id: string }) => tout().get(p.id);
export const versions = (p: { id: string }) => groupe(p)?.list.length ?? 1;
// Une carte par modèle : la première rencontrée, dans l'ordre de la liste.
export function uniques<T extends { id: string }>(l: T[]): T[] { const vu = new Set<Groupe>(); return l.filter((p) => { const g = groupe(p); if (!g) return true; if (vu.has(g)) return false; vu.add(g); return true; }); }
// Une carte par modèle, représentée par sa version en stock la moins chère (ou la moins chère au kilo).
// Une annonce isolée (lib/prix-fiable) ne représente le modèle que s'il n'a rien d'autre : sinon la carte annonçait « dès 703,58 € » sur un prix que la page de la gamme écarte.
const prix = (p: Product) => { const b = best(p); return (b.stock ? 0 : 1e6) + (b.stock && (!offreFiable(p, b) || isolee(p)) ? 5e5 : 0) + b.price; };
export function chefs<T extends Product>(l: T[], cout: (p: Product) => number = prix): T[] {
  const tete = new Map<Groupe, T>(); for (const p of l) { const g = groupe(p); if (g && (!tete.has(g) || cout(p) < cout(tete.get(g)!))) tete.set(g, p); }
  return uniques(l).map((p) => { const g = groupe(p); return g ? tete.get(g)! : p; });
}
// Choix proposés sur une fiche : pour chaque caractéristique, la version la plus proche de celle affichée.
export type Choix = { axe: Axe; list: { v: string; href: string; on: boolean; stock: boolean; prix: number }[] };
const num = (v: string) => parseFloat(v.replace(",", ".")) * (/\bTo\b/.test(v) ? 1000 : 1);
const POIGNET = ["S", "S/M", "M", "M/L", "L"];
export function choix(p: Product): Choix[] {
  const g = groupe(p); if (!g) return [];
  const moi = g.list.find((x) => x.p.id === p.id)!.l.axes;
  return ORDRE.flatMap((axe): Choix[] => {
    const vals = [...new Set(g.list.map((x) => x.l.axes[axe]).filter((v): v is string => !!v))]; if (vals.length < 2) return [];
    const rang = (v: string) => axe === "Tour de poignet" ? POIGNET.indexOf(v) : /^Avec 4G$/.test(v) ? 1 : /^\d/.test(v) ? num(v) : 0;
    const list = vals.sort((a, b) => rang(a) - rang(b) || a.localeCompare(b, "fr")).map((v) => {
      const c = g.list.filter((x) => x.l.axes[axe] === v).map((x) => ({ x, s: ORDRE.reduce((n, a) => n + (a !== axe && x.l.axes[a] === moi[a] ? (a === "Couleur" || a === "Tour de poignet" ? 1 : 3) : 0), 0), o: best(x.p) })).map((y) => ({ ...y, s: y.s + (y.o.stock ? 2.5 : 0) })).sort((a, b) => b.s - a.s || Number(b.o.stock) - Number(a.o.stock) || a.o.price - b.o.price);
      const on = moi[axe] === v, t = on ? (c.find((y) => y.x.p.id === p.id) ?? c[0]) : c[0];
      return { v, href: `/produit/${t.x.p.slug}/`, on, stock: t.o.stock, prix: t.o.price };
    });
    return [{ axe, list }];
  });
}
// Autres fiches du même modèle que les choix n'atteignent pas (même version vendue par un autre magasin).
export const meme = (p: Product) => { const g = groupe(p); if (!g) return []; const s = sig(g.list.find((x) => x.p.id === p.id)!.l); return g.list.filter((x) => x.p.id !== p.id && sig(x.l) === s).map((x) => x.p); };
export const reste = (p: Product) => groupe(p)?.list.filter((x) => x.p.id !== p.id).map((x) => withVerdict(x.p)) ?? [];
