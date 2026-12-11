// Données des Shorts YouTube (scripts/reels.mjs les lit sur /api/shorts.json). Rien d'inventé : les mois favorables des pages
// /quand-acheter/, les prix du jour et les plus bas relevés, le bilan agrégé du dernier Black Friday mesuré.
import { families, rows, type Family } from "./families";
import { merchant, type Product } from "./data";
import { photos } from "./photos";
import { brief } from "./title";
import { bilans } from "./black-friday";
import { gapList } from "./collections";
const JOUR = 864e5;
// prixMin : le moins cher du sujet en stock. modele, prix, plusBas : le modèle montré dans la vidéo (celui dont le plus bas de
// l'année est le plus net sous son prix du jour, sinon le moins cher), image : sa photo.
export type Sujet = { slug: string; nom: string; one: string; meilleurs: number[]; prixMin: number; modele: string; prix: number; plusBas: number | null; plusBasLe: string | null; image: string; images: string[]; url: string };
export type ProduitShort = { slug: string; nom: string; sujet: string; one: string; image: string; prix: number; chez: string; plusBas: number; plusBasLe: string; histo: [string, number][] };
// Short de l'extension : même produit, deux magasins (jamais Amazon, que l'extension ne couvre pas).
export type Ecart = { slug: string; nom: string; image: string; cher: { m: string; p: number }; bas: { m: string; p: number }; gap: number };
export type Shorts = { ecarts: Ecart[]; sujets: Sujet[]; produits: ProduitShort[]; blackFriday: { an: number; n: number; moins: number; pareil: number; plus: number; apres: { n: number; plus: number; jusqua: string } | null } | null };
// Au plus n points, le plus bas toujours gardé (la courbe doit toucher la bonne réponse).
const reduire = (h: [string, number][], n = 60): [string, number][] => {
  if (h.length <= n) return h;
  const lo = h.reduce((a, x) => (x[1] < a[1] ? x : a)), pas = (h.length - 1) / (n - 2);
  const l = Array.from({ length: n - 1 }, (_, i) => h[Math.round(i * pas)]);
  return [...new Set([...l, lo])].sort((a, b) => a[0].localeCompare(b[0]));
};
// Le modèle de référence d'un sujet : le moins cher en stock qui a une photo (comme les « phares » du calendrier).
const enStock = (f: Family) => rows(f).filter((x) => x.stock && photos(x.p).length).sort((a, b) => a.p.v.current - b.p.v.current);
// Jusqu'à 3 photos différentes de la famille (les moins chers d'abord) : les cartes empilées de la vidéo.
const images = (f: Family) => [...new Set(enStock(f).map((x) => photos(x.p)[0]))].slice(0, 3);
// Plus bas des 12 derniers mois, aux dates où le produit était en stock, sur au moins 30 jours de relevés ; null s'il n'est pas
// nettement sous le prix du jour (3 %), ou s'il l'est de plus de 40 % (presque toujours une erreur de prix ou un autre modèle).
const basAn = (p: Product) => {
  const fin = Date.parse(p.history.at(-1)!.d), h = p.history.filter((y) => y.s && Date.parse(y.d) >= fin - 365 * JOUR);
  if (!h.length || fin - Date.parse(h[0].d) < 30 * JOUR) return null;
  const prix = p.history.at(-1)!.p, lo = Math.min(...h.map((y) => y.p));
  if (Math.round(lo) >= Math.round(prix) || lo > prix * 0.97 || lo < prix * 0.6) return null;
  return { lo, le: h.findLast((y) => y.p === lo)!.d, h };
};
export function shorts(site: string): Shorts {
  const sujets = families.flatMap((f): Sujet[] => {
    const l = enStock(f); if (!l.length) return [];
    const m = l.map((x) => ({ x, b: basAn(x.p) })).filter((y) => y.b).sort((a, b) => a.b!.lo / a.x.p.v.current - b.b!.lo / b.x.p.v.current)[0] ?? { x: l[0], b: null };
    const im = photos(m.x.p)[0];
    return [{ slug: f.slug, nom: f.name, one: f.one, meilleurs: [...f.months].sort((a, b) => a - b), prixMin: l[0].p.v.current, modele: brief(m.x.p.name, 60), prix: m.x.p.v.current,
      plusBas: m.b?.lo ?? null, plusBasLe: m.b?.le ?? null, image: im, images: [im, ...images(f).filter((u) => u !== im)].slice(0, 3), url: `${site}/quand-acheter/${f.slug}/` }];
  });
  // « Devine le prix » : jusqu'à 3 modèles par sujet dont le plus bas de l'année est connu.
  const produits = families.flatMap((f) => enStock(f).flatMap((x): ProduitShort[] => {
    const p = x.p, b = basAn(p); if (!b) return [];
    return [{ slug: p.slug, nom: brief(p.name, 60), sujet: f.slug, one: f.one, image: photos(p)[0], prix: p.v.current, chez: merchant(p.merchant).name, plusBas: b.lo, plusBasLe: b.le, histo: reduire(b.h.map((y): [string, number] => [y.d, y.p])) }];
  }).slice(0, 3));
  const b = bilans().find((x) => x.ok);
  // Un écart montré en vidéo doit être vrai aujourd'hui : les deux prix relevés depuis moins de 36 heures,
  // et un écart plausible pour le même produit neuf (au plus +60 %, sinon variante ou vendeur tiers).
  const frais = (d?: string) => !!d && Date.now() - Date.parse(d) < 36 * 3600e3;
  const ecarts = gapList(80).filter((g) => !/amazon/i.test(g.from.name + g.to.name) && photos(g.p)[0] && frais(g.from.date) && frais(g.to.date) && g.to.price <= g.from.price * 1.6).slice(0, 10)
    .map((g): Ecart => ({ slug: g.p.slug, nom: brief(g.p.name, 50), image: photos(g.p)[0], cher: { m: g.to.name, p: g.to.price }, bas: { m: g.from.name, p: g.from.price }, gap: g.gap }));
  return { ecarts, sujets, produits, blackFriday: b ? { an: b.an, n: b.n, moins: b.moins, pareil: b.pareil, plus: b.plus, apres: b.apres } : null };
}
