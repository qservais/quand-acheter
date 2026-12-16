// Silo « soldes » (docs/seo/2026-12-16-silo-soldes-calendrier-editorial.md) : page mère /soldes/ et ses filles, toutes calculées.
// Aucune date écrite ici : tout dérive de lib/events (règle belge) et de lib/soldes (règle des 30 jours), pour chaque édition à venir.
import { MERCHANTS } from "../../config/merchants.mjs";
import { inStock, live, type Product } from "./data";
import { attente, nextSales, sales } from "./events";
import { magasins, type Magasin } from "./magasins";
import { slugify } from "./collections";
import { promos, remise, type Promo, type Remise } from "./soldes";
import { uniques } from "./variantes";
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
// Indexée si le magasin a sa page (lib/magasins, ok) et au moins MAG_MIN fiches suivies : sinon en ligne, hors index et hors plan du site.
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
    return { m, path: `/soldes/magasins/${m.slug}/`, suivis, baisses: uniques(promos(suivis).map((x) => ({ ...x, id: x.p.id }))), reperes, ok: m.ok && suivis.length >= MAG_MIN };
  }).filter((x) => x.suivis.length > 0);
})();
export const soldesMagasin = (slug: string) => soldesMagasins().find((x) => x.m.slug === slug);
