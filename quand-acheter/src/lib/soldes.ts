import { inStock, live, navCategories, stale, withVerdict, type Category, type Product } from "./data";
import { attente, sales } from "./events";
import { uniques } from "./variantes";
import { avantSoldes, fenetre30 } from "./prix-regles";
// Soldes par rayon : la règle belge des annonces de réduction compare le prix du jour au plus bas prix des 30 jours précédents.
const jours = (p: Product) => new Set(p.history.map((h) => h.d)).size;
export const suivis = (slug: string) => live().filter((p) => p.category === slug && inStock(p) && jours(p) >= 14);
// complet : la fenêtre de 30 jours est couverte (lib/prix-regles, fenetre30).
export type Remise = { p: ReturnType<typeof withVerdict>; prix: number; bas: number; depuis: string; off: number; complet: boolean; soldes?: true; mag?: string }; // mag : autre magasin que celui de la fiche (lib/soldes-selection)
// Deux cohortes, jamais mêlées sous un même titre : fenêtre de 30 jours couverte, ou historique plus court.
export const cohortes = <T extends { complet: boolean }>(l: T[]) => ({ complets: l.filter((x) => x.complet), partiels: l.filter((x) => !x.complet) });
// Veille des soldes en cours (aujourd'hui), ou null hors soldes.
export const veilleSoldes = (now = new Date()) => { const s = autour(now).find((x) => iso(now) >= x.from && iso(now) <= x.to); return s ? iso(new Date(Date.parse(s.from) - 864e5)) : null; };
// Prix du jour comparé au plus bas relevé dans les 30 jours qui précèdent (pas au prix le plus haut, pas à un prix barré).
export function remise(p: Product): Remise | null {
  if (!p.history.at(-1)?.s) return null;
  const v = veilleSoldes(), r = v ? avantSoldes(p.history, v) : fenetre30(p.history); return r && { p: withVerdict(p), ...r };
}
// Seuls les grands rayons avec au moins 8 produits en stock suivis depuis 14 jours ont une page.
let ok: Category[] | null = null;
export const rayonsSoldes = () => ok ??= navCategories.filter((c) => suivis(c.slug).length >= 8);
// Vraies remises (au moins 1 %), une version par modèle, et sinon les produits les plus suivis avec leur plus bas des 30 jours.
export function soldesRayon(slug: string) {
  const l = uniques(suivis(slug).map(remise).filter((x): x is Remise => !!x).sort((a, b) => b.off - a.off || a.prix - b.prix).map((x) => ({ ...x, id: x.p.id })));
  return { baisses: l.filter((x) => x.off >= 0.01), reperes: [...l].sort((a, b) => b.p.history.length - a.p.history.length || a.prix - b.prix).slice(0, 8) };
}
// Vraie promo : en stock, suivi chaque jour sur tout le mois écoulé, au moins 5 % sous le plus bas des 30 jours précédents.
// Plus strict que suivis() : sans 30 jours de nos propres relevés, on ne connaît pas ce plus bas et on ne dit rien.
// Une hausse puis une baisse (fakePromo, sur 90 jours) n'est pas annoncée comme promo, même sous le plus bas des 30 jours.
const iso = (d: Date) => d.toISOString().slice(0, 10), autour = (now: Date) => [...sales(now.getUTCFullYear() - 1), ...sales(now.getUTCFullYear()), ...sales(now.getUTCFullYear() + 1)];
// Période légale des soldes en cours : le mot « soldes » ; sinon « promo ».
export const enSoldes = (now = new Date()) => autour(now).some((s) => iso(now) >= s.from && iso(now) <= s.to);
// Période d'attente (art. VI.29 CDE) : elle vise vêtements, chaussures et maroquinerie. Par prudence, aucun de ces mots sur les valises pendant ce mois-là.
const ATTENTE = new Set(["valises"]);
export const enAttente = (now = new Date()) => autour(now).some((s) => { const a = attente(s); return iso(now) >= a.from && iso(now) <= a.to; });
export type Promo = Remise & { mot: "soldes" | "promo" };
export function promo(p: Product, now = new Date()): Promo | null {
  if (stale(p) || !inStock(p) || withVerdict(p).v.fakePromo) return null;
  const cur = p.history.at(-1)!, lim = new Date(Date.parse(cur.d) - 30 * 864e5).toISOString().slice(0, 10), own = p.history.filter((h) => !h.a);
  if (!own.length || own[0].d > lim || new Set(own.filter((h) => h.d >= lim && h.d < cur.d).map((h) => h.d)).size < 14) return null;
  const r = remise(p); if (!r || r.off < 0.05 || (r.soldes && !r.complet)) return null;
  if (enSoldes(now)) return { ...r, mot: "soldes" };
  return enAttente(now) && ATTENTE.has(p.category) ? null : { ...r, mot: "promo" };
}
// Toutes les vraies promos d'une liste, la plus forte d'abord.
export const promos = (l: Product[], now = new Date()) => l.map((p) => promo(p, now)).filter((x): x is Promo => !!x).sort((a, b) => b.off - a.off || a.prix - b.prix);
