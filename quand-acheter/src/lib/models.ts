import { plus } from "./axes";
import { live, withVerdict } from "./data";
import { LANGUE } from "./langue";
import { best } from "./offers";
import { offreFiable } from "./prix-fiable";
import { modeleCourt, split } from "./title";
import { families, members, type Family } from "./families";
// Modèles en vente : toutes les couleurs et capacités d'un même nom, réunies.
export const SAFE = new Set(["consoles", "smartphones", "ordinateurs-portables", "ecouteurs-casques", "tablettes", "montres-connectees", "enceintes"]);
type P = ReturnType<typeof withVerdict>;
export type Model = { cat: string; cle: string; brand: string; base: string; full: string; list: P[]; on: boolean; min: number; low: number; lowDate: string; lead: P; caps: Cap[]; lowNom: string; lowArchive: boolean };
// isolee : la seule offre en stock de cette capacité n'est pas à prix fiable (lib/prix-fiable) ; elle se montre, mais ne fonde ni écart ni conseil.
export type Cap = { name: string; min: number; p: P; isolee: boolean };
// Une seule écriture par site : « 256GB » dans un nom français vaut « 256 Go » (et « 256 Go » vaut « 256 GB » sur le site néerlandais). Sinon la fiche
// n'avait pas de capacité : le 31/12/2026, l'iPhone 17 Pro Max 256 Go à 1 067 € manquait au duel belge, qui annonçait 1 255 €.
const UNITE: Record<string, [string, string]> = { g: ["Go", "GB"], t: ["To", "TB"] };
export const capNom = (nom: string, nl = (LANGUE as string) === "nl") => (nom.match(/\d+\s?(?:Go|To|GB|TB)\b(?!\/)|\b\d{2}\s?mm\b/gi) ?? []).map((x) => x.replace(/(\d)\s?([a-z]+)/i, (_, n: string, u: string) => `${n} ${/mm/i.test(u) ? "mm" : UNITE[u[0].toLowerCase()][nl ? 1 : 0]}`)).join(" / ");
const capOf = (p: P) => capNom(p.name);
// Du moins cher au plus cher, en stock d'abord ; une offre à prix fiable (lib/prix-fiable, la règle de tous les « dès … ») passe devant une annonce relevée une ou deux fois,
// sinon le duel annonçait l'iPhone 16 à 688,59 € quand sa page « Quand acheter » disait 795 €.
const ordre = (a: P, b: P) => Number(best(b).stock) - Number(best(a).stock) || Number(offreFiable(b)) - Number(offreFiable(a)) || best(a).price - best(b).price;
const sansAn = (b: string) => b.replace(/\s*\(20\d\d[^)]*\)/g, "");
// Clé de modèle de chaque fiche : rayon, marque, nom sans les caractéristiques ni l'année. Une fiche sans marque (flux bol) prend celle du même modèle
// chez une marque connue, sinon la marque que son nom porte en tête : « Apple iPhone 16 » sans marque, c'est l'iPhone 16 d'Apple.
// Avant, deux pages comparaient l'iPhone 17 et l'iPhone 16 avec des prix différents. Aussi lue par lib/langue, avec les noms de l'autre site.
export function clesModeles(l: { category: string; brand?: string | null; name: string }[]): string[] {
  const cle = (p: { category: string }, marque: string, base: string) => `${p.category}|${marque.toLowerCase()}|${plus(p.category, sansAn(base).toLowerCase())}`;
  const sures = new Set(l.flatMap((p) => p.brand ? [cle(p, p.brand, split(p.name, p.brand).base)] : [])), marques = [...new Set(l.flatMap((p) => p.brand ? [p.brand] : []))];
  return l.map((p) => { if (p.brand) return cle(p, p.brand, split(p.name, p.brand).base);
    const n = p.name.toLowerCase(), nu = split(p.name).base, tete = marques.filter((b) => n.startsWith(`${b.toLowerCase()} `)).map((b) => cle(p, b, split(p.name, b).base));
    return tete.find((k) => sures.has(k)) ?? marques.map((b) => cle(p, b, nu)).find((k) => sures.has(k)) ?? tete[0] ?? cle(p, "", nu); });
}
// « S26+ » chez bol, « S26 Plus » chez Coolblue : le nom (et l'adresse des duels, déjà connue de Google) reste « S26 Plus » dès qu'un magasin l'écrit ainsi.
const nomPlus = (l: P[], marque?: string) => l.some((p) => /\d\+/.test(p.name)) ? l.map((p) => sansAn(split(p.name, marque).base)).find((b) => plus(l[0].category, b.toLowerCase()) !== b.toLowerCase()) : undefined;
let cache: Model[] | null = null;
export const all = (): Model[] => cache ??= (() => {
  const l = live().map(withVerdict).filter((p) => SAFE.has(p.category)), cles = clesModeles(l), m = new Map<string, P[]>(), noms = new Map(l.flatMap((p) => p.brand ? [[p.brand.toLowerCase(), p.brand] as const] : []));
  l.forEach((p, i) => m.set(cles[i], [...(m.get(cles[i]) ?? []), p]));
  return [...m].map(([cle, l]) => { const s = l.toSorted(ordre), lead = s.find((p) => p.image) ?? s[0], marque = noms.get(cle.split("|")[1]), base = nomPlus(l, marque) ?? sansAn(split(lead.name, marque).base), brand = (marque ?? "").replace(/^Soundcore by Anker$/i, "Soundcore"), pts = l.flatMap((p) => p.history.map((h) => ({ ...h, de: p }))), lp = pts.reduce((a, b) => (b.p < a.p ? b : a)), jour = best(s[0]).stock && best(s[0]).price < lp.p;
    const caps = new Map<string, P>(); for (const p of s.filter((x) => best(x).stock)) { const c = capOf(p); if (c && !caps.has(c)) caps.set(c, p); }
    return { cat: lead.category, cle, brand, base, full: base.toLowerCase().startsWith(brand.toLowerCase().split(" ")[0]) || /^(redmi|poco|iphone|ipad|macbook|airpods|galaxy|pixel)/i.test(base) ? base : `${brand} ${base}`, list: s, on: best(s[0]).stock, min: best(s[0]).price, low: best(s[0]).stock && best(s[0]).price < lp.p ? best(s[0]).price : lp.p, lowDate: best(s[0]).stock && best(s[0]).price < lp.p ? best(s[0]).date : lp.d, lead, caps: [...caps].map(([name, p]) => ({ name, p, min: best(p).price, isolee: !offreFiable(p) })).sort((a, b) => a.min - b.min), lowNom: split((jour ? s[0] : lp.de).name, (jour ? s[0] : lp.de).brand).specs.slice(0, 2).join(", "), lowArchive: !jour && !!lp.a }; });
})();
// Une gamme (config/families.mjs) vue comme un modèle : pour les duels entre gammes de marques différentes (robots pâtissiers…).
// Nulle si la gamme n'est pas publiée (moins de 3 produits).
export const fromFamily = (f: Family): Model | null => {
  if (!families.includes(f)) return null;
  const l = members(f).map(withVerdict); if (!l.length) return null;
  const s = l.toSorted(ordre), lead = s.find((p) => p.image) ?? s[0], lp = l.flatMap((p) => p.history.map((h) => ({ ...h, de: p }))).reduce((a, b) => (b.p < a.p ? b : a)), b0 = best(s[0]), jour = b0.stock && b0.price < lp.p;
  return { cat: f.cat, cle: "", brand: f.name.split(" ")[0], base: f.name, full: f.name, list: s, on: b0.stock, min: b0.price, low: b0.stock && b0.price < lp.p ? b0.price : lp.p, lowDate: b0.stock && b0.price < lp.p ? b0.date : lp.d, lead, caps: [], lowNom: modeleCourt((jour ? s[0] : lp.de).name, 44), lowArchive: !jour && !!lp.a };
};
