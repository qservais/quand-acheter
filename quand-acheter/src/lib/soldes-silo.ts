// Silo « soldes » (docs/seo/2026-12-16-silo-soldes-calendrier-editorial.md) : page mère /soldes/ et ses filles, toutes calculées.
// Aucune date écrite ici : tout dérive de lib/events (règle belge) et de lib/soldes (règle des 30 jours), pour chaque édition à venir.
import { MERCHANTS } from "../../config/merchants.mjs";
import { inStock, live, type Product } from "./data";
import { attente, nextSales, sales } from "./events";
import { magasins, type Magasin } from "./magasins";
import { slugify } from "./collections";
import { promos, remise, type Promo, type Remise } from "./soldes";
import { uniques } from "./variantes";
import { BAISSE, propres } from "./prix-fiable";
const iso = (d: Date) => d.toISOString().slice(0, 10);
// « 1er janvier 2027 », « samedi 2 janvier 2027 », « 2-31 janvier » (titres courts).
const DATE = new Intl.DateTimeFormat("fr-BE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }), JOUR = new Intl.DateTimeFormat("fr-BE", { weekday: "long", timeZone: "UTC" }), MOIS = new Intl.DateTimeFormat("fr-BE", { month: "long", timeZone: "UTC" });
export const le = (d: string) => isNaN(Date.parse(d)) ? "" : DATE.format(new Date(d)).replace(/^1 /, "1er ");
export const jourLong = (d: string) => `${JOUR.format(new Date(d))} ${le(d)}`;
export const plage = (a: string, b: string) => { const m = (d: string) => MOIS.format(new Date(d)), j = (d: string) => Number(d.slice(8, 10)) === 1 ? "1er" : String(Number(d.slice(8, 10))); return m(a) === m(b) ? `${j(a)}-${j(b)} ${m(b)}` : `${j(a)} ${m(a)}-${j(b)} ${m(b)}`; };
// Les n prochaines éditions (en cours comprise), hiver et été, avec leur période d'attente.
export const editions = (n = 4, now = new Date()) => { const y = now.getUTCFullYear(), t = iso(now);
  return [y, y + 1, y + 2].flatMap(sales).filter((s) => s.to >= t).slice(0, n).map((s) => ({ ...s, an: s.from.slice(0, 4), hiver: s.from.slice(5, 7) === "01", attente: attente(s), veille: /-(01-02|06-30)$/.test(s.from) })); };
// « hiver 2027 » / « été 2027 » : la forme des recherches (« soldes d’hiver 2027 »).
export const saison = (s = nextSales()) => s.from.slice(5, 7) === "01" ? "d’hiver" : "d’été";
// Vraies promos de tout le site (lib/soldes, promo) : une version par modèle, la plus forte remise d'abord.
// En dessous de VP_MIN, la page /soldes/vraies-promos/ reste en ligne mais hors index et hors plan du site.
export const VP_MIN = 8;
let vp: Promo[] | null = null;
export const vraiesPromos = () => vp ??= uniques(promos(live()).map((x) => ({ ...x, id: x.p.id })));
export const vraiesPromosOk = () => vraiesPromos().length >= VP_MIN;
// Soldes d'un magasin : ses propres fiches (prix relevés chez lui), en stock et suivies depuis au moins 14 jours (comme lib/soldes, suivis).
// Page seulement avec au moins MAG_MIN fiches suivies ; indexée si le magasin a aussi sa page (lib/magasins, ok).
export const MAG_MIN = 20;
export type SoldesMagasin = { m: Magasin; path: string; suivis: Product[]; baisses: Promo[]; reperes: Remise[]; ok: boolean };
const jours = (p: Product) => new Set(p.history.map((h) => h.d)).size;
let sm: SoldesMagasin[] | null = null;
export const soldesMagasins = (): SoldesMagasin[] => sm ??= (() => {
  const ids = new Map<string, Set<string>>();
  for (const x of MERCHANTS as { id: string; name: string; disabled?: boolean }[]) { if (x.disabled) continue; const k = slugify(x.name); ids.set(k, (ids.get(k) ?? new Set()).add(x.id)); }
  return magasins().map((m) => {
    const chez = ids.get(m.slug) ?? new Set<string>(), suivis = live().filter((p) => chez.has(p.merchant) && inStock(p) && jours(p) >= 14);
    const reperes = uniques(suivis.map(remise).filter((x): x is Remise => !!x).map((x) => ({ ...x, id: x.p.id }))).sort((a, b) => b.p.history.length - a.p.history.length || a.prix - b.prix).slice(0, 12);
    return { m, path: `/soldes/magasins/${m.slug}/`, suivis, baisses: uniques(promos(suivis).map((x) => ({ ...x, id: x.p.id }))), reperes, ok: m.ok };
  }).filter((x) => x.suivis.length >= MAG_MIN);
})();
export const soldesMagasin = (slug: string) => soldesMagasins().find((x) => x.m.slug === slug);
// Référence du prix du jour : le plus bas des 30 jours précédents (lib/soldes, remise). Tant que nos relevés couvrent moins de 25 jours,
// on écrit la vraie fenêtre (« plus bas relevé depuis le 29 novembre ») ; « 30 jours » ensuite, tout seul.
export const fenetreCourte = (depuis: string, jour: string) => Date.parse(jour) - Date.parse(depuis) < 25 * 864e5;
export const reference = (depuis: string, jour: string) => fenetreCourte(depuis, jour) ? `plus bas relevé depuis le ${le(depuis)}` : "plus bas des 30 jours précédents";
// Chiffres propres à une page (rayon, magasin, tout le site), un modèle compté une fois (lib/variantes, uniques) :
// depuis : début médian de la fenêtre de référence (la plupart des relevés quotidiens commencent fin novembre 2026) ;
// au plus bas de la fenêtre (à 0,5 % près, sans être 1 % dessous) : apresBaisse seulement après une vraie baisse (définition commune, lib/prix-fiable : prix du jour
// au moins BAISSE sous le plus haut de nos relevés), sinon stables (ce n'est pas un signal) ;
// sous : au moins 1 % sous ce plus bas (les vraies baisses du jour) ; mediane et meilleure : sur ces seules baisses.
export type Stats30 = { n: number; stables: number; apresBaisse: number; sous: number; mediane: number | null; meilleure: Remise | null; top: Remise[]; depuis: string; jour: string };
const med = (l: number[]) => { const a = l.toSorted((x, y) => x - y), k = a.length >> 1; return a.length ? (a.length % 2 ? a[k] : (a[k - 1] + a[k]) / 2) : null; };
export function stats30(ps: Product[]): Stats30 {
  const l = uniques(ps.map(remise).filter((x): x is Remise => !!x).map((x) => ({ ...x, id: x.p.id }))), s = l.filter((x) => x.off >= 0.01).sort((a, b) => b.off - a.off);
  const stable = (x: Remise) => x.off > -0.005 && x.off < 0.01 && x.prix > Math.max(...propres(x.p).map((h) => h.p)) * (1 - BAISSE);
  return { n: l.length, stables: l.filter(stable).length, apresBaisse: l.filter((x) => x.off > -0.005 && x.off < 0.01 && !stable(x)).length, sous: s.length, mediane: med(s.map((x) => x.off)), meilleure: s[0] ?? null, top: s.slice(0, 12),
    depuis: l.map((x) => x.depuis).sort()[l.length >> 1] ?? "", jour: l.map((x) => x.p.history.at(-1)!.d).sort().at(-1) ?? "" };
}
let tout: Stats30 | null = null;
export const statsSite = () => tout ??= stats30(live().filter((p) => inStock(p) && jours(p) >= 14));
// Exemples pour la courbe « vraie ou fausse promo » : seulement des cas parlants, sinon pas de visuel.
// vraie : le prix du jour est au moins 3 % sous le plus bas de la fenêtre (une vraie variation) ;
// fausse : un produit « hausse puis baisse » (score.ts, fakePromo).
export const exemples = () => {
  const l = live().filter((p) => inStock(p) && jours(p) >= 14).map(remise).filter((x): x is Remise => !!x);
  const vraie = l.filter((x) => x.off >= 0.03).toSorted((a, b) => b.off - a.off || b.p.history.length - a.p.history.length)[0] ?? null;
  const fausse = l.filter((x) => x.p.v.fakePromo).toSorted((a, b) => b.p.history.length - a.p.history.length)[0] ?? null;
  return { vraie, fausse };
};
// Décembre ou soldes de janvier : sur la dernière édition d'hiver terminée, plus bas relevé en stock en décembre précédent contre plus bas pendant les soldes,
// pour chaque produit relevé (par nous, pas d'archive) dans les deux périodes. En dessous de DJ_MIN produits : pas de chiffre (n seul), la page le dit.
export const DJ_MIN = 20;
export function decembreJanvier(now = new Date()) {
  const t = iso(now), y = now.getUTCFullYear(), h = [sales(y)[0], sales(y - 1)[0]].find((x) => x.to < t)!, dy = Number(h.from.slice(0, 4)) - 1, de = `${dy}-12-01`, a = `${dy}-12-31`;
  const ecarts: number[] = []; let moins = 0;
  for (const p of live()) { const own = p.history.filter((x) => x.s && !x.a), d = own.filter((x) => x.d >= de && x.d <= a), j = own.filter((x) => x.d >= h.from && x.d <= h.to);
    if (!d.length || !j.length) continue; const md = Math.min(...d.map((x) => x.p)), mj = Math.min(...j.map((x) => x.p)); ecarts.push(mj / md - 1); if (mj <= md * 0.99) moins++; }
  return { edition: h, decembre: [de, a] as [string, string], n: ecarts.length, moins, mediane: med(ecarts), ok: ecarts.length >= DJ_MIN };
}
// Guide « décembre ou janvier » : ouvert aux moteurs seulement quand la comparaison est chiffrée.
export const blocOk = (bloc?: string) => bloc !== "decembre" || decembreJanvier().ok;
