// Données des Shorts YouTube (scripts/reels.mjs les lit sur /api/shorts.json). Rien d'inventé : les mois favorables des pages
// /quand-acheter/, les prix du jour et les plus bas relevés, le bilan agrégé du dernier Black Friday mesuré.
import { families, rows, type Family } from "./families";
import { merchant } from "./data";
import { photos } from "./photos";
import { brief } from "./title";
import { bilans } from "./black-friday";
const JOUR = 864e5;
export type Sujet = { slug: string; nom: string; one: string; meilleurs: number[]; prixMin: number; plusBas: number | null; modele: string; image: string; url: string };
export type ProduitShort = { slug: string; nom: string; sujet: string; one: string; image: string; prix: number; chez: string; plusBas: number; plusBasLe: string; histo: [string, number][] };
export type Shorts = { sujets: Sujet[]; produits: ProduitShort[]; blackFriday: { an: number; n: number; moins: number; pareil: number; plus: number; apres: { n: number; plus: number; jusqua: string } | null } | null };
// Au plus n points, le plus bas toujours gardé (la courbe doit toucher la bonne réponse).
const reduire = (h: [string, number][], n = 60): [string, number][] => {
  if (h.length <= n) return h;
  const lo = h.reduce((a, x) => (x[1] < a[1] ? x : a)), pas = (h.length - 1) / (n - 2);
  const l = Array.from({ length: n - 1 }, (_, i) => h[Math.round(i * pas)]);
  return [...new Set([...l, lo])].sort((a, b) => a[0].localeCompare(b[0]));
};
// Le modèle de référence d'un sujet : le moins cher en stock qui a une photo (comme les « phares » du calendrier).
const phare = (f: Family) => rows(f).filter((x) => x.stock && photos(x.p).length).sort((a, b) => a.p.v.current - b.p.v.current)[0];
export function shorts(site: string): Shorts {
  const sujets = families.flatMap((f): Sujet[] => {
    const r = phare(f); if (!r) return [];
    const prix = r.p.v.current;
    return [{ slug: f.slug, nom: f.name, one: f.one, meilleurs: [...f.months].sort((a, b) => a - b), prixMin: prix, plusBas: r.known && r.lo < prix * 0.99 ? r.lo : null,
      modele: brief(r.p.name, 60), image: photos(r.p)[0], url: `${site}/quand-acheter/${f.slug}/` }];
  });
  // « Devine le prix » : le plus bas des 12 derniers mois, sur au moins 30 jours de relevés, nettement sous le prix du jour.
  // Une chute de plus de 60 % est presque toujours une erreur de prix chez le marchand : écartée.
  const produits = families.flatMap((f) => rows(f).filter((x) => x.stock && photos(x.p).length).flatMap((x): ProduitShort[] => {
    const p = x.p, fin = Date.parse(p.history.at(-1)!.d), h = p.history.filter((y) => Date.parse(y.d) >= fin - 365 * JOUR);
    if (fin - Date.parse(h[0].d) < 30 * JOUR) return [];
    const prix = p.v.current, lo = Math.min(...h.map((y) => y.p)), le = h.findLast((y) => y.p === lo)!.d;
    if (Math.round(lo) >= Math.round(prix) || lo > prix * 0.97 || lo < prix * 0.4) return [];
    return [{ slug: p.slug, nom: brief(p.name, 60), sujet: f.slug, one: f.one, image: photos(p)[0], prix, chez: merchant(p.merchant).name, plusBas: lo, plusBasLe: le, histo: reduire(h.map((y): [string, number] => [y.d, y.p])) }];
  }).slice(0, 3));
  const b = bilans().find((x) => x.ok);
  return { sujets, produits, blackFriday: b ? { an: b.an, n: b.n, moins: b.moins, pareil: b.pareil, plus: b.plus, apres: b.apres } : null };
}
