import { inStock, live, navCategories, withVerdict, type Category, type Product } from "./data";
import { uniques } from "./variantes";
// Soldes par rayon : la règle belge des annonces de réduction compare le prix du jour au plus bas prix des 30 jours précédents.
const jours = (p: Product) => new Set(p.history.map((h) => h.d)).size;
export const suivis = (slug: string) => live().filter((p) => p.category === slug && inStock(p) && jours(p) >= 14);
export type Remise = { p: ReturnType<typeof withVerdict>; prix: number; bas: number; depuis: string; off: number };
// Prix du jour comparé au plus bas relevé dans les 30 jours qui précèdent (pas au prix le plus haut, pas à un prix barré).
export function remise(p: Product): Remise | null {
  const cur = p.history.at(-1); if (!cur?.s) return null;
  const lim = new Date(Date.parse(cur.d) - 30 * 864e5).toISOString().slice(0, 10), avant = p.history.filter((h) => h.d >= lim && h.d < cur.d);
  if (!avant.length) return null;
  const bas = Math.min(...avant.map((h) => h.p));
  return { p: withVerdict(p), prix: cur.p, bas, depuis: avant[0].d, off: 1 - cur.p / bas };
}
// Seuls les grands rayons avec au moins 8 produits en stock suivis depuis 14 jours ont une page.
let ok: Category[] | null = null;
export const rayonsSoldes = () => ok ??= navCategories.filter((c) => suivis(c.slug).length >= 8);
// Vraies remises (au moins 1 %), une version par modèle, et sinon les produits les plus suivis avec leur plus bas des 30 jours.
export function soldesRayon(slug: string) {
  const l = uniques(suivis(slug).map(remise).filter((x): x is Remise => !!x).sort((a, b) => b.off - a.off || a.prix - b.prix).map((x) => ({ ...x, id: x.p.id })));
  return { baisses: l.filter((x) => x.off >= 0.01), reperes: [...l].sort((a, b) => b.p.history.length - a.p.history.length || a.prix - b.prix).slice(0, 8) };
}
