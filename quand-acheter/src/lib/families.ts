import { FAMILIES } from "../../config/families.mjs";
import { live, inStock, withVerdict, type Product } from "./data";
import { pouces } from "./facings/tech/lire";
import { FAMILLES_FR } from "../../config/langues.mjs";
// pouces : famille d'une taille d'écran (silo TV : « TV 55 pouces »), lue comme le gabarit des tailles (lib/facings/tech/lire) plutôt que par le motif du nom.
// seuil : page ouverte aux moteurs seulement si l'historique suffit (ouverture) ; nl: false : pas encore traduite, absente du site néerlandais (config/langues.mjs, FAMILLES_FR).
export type Family = { slug: string; name: string; one: string; cat: string; match: RegExp; months: number[]; answer: string; points: [string, string][]; pouces?: number; seuil?: boolean; nl?: boolean };
// Site néerlandais : vrai (nl/patchs.mjs). Les familles de FAMILLES_FR (config/langues.mjs, seule liste pour tous les silos) n'y sont pas construites.
const NEERLANDAIS = false;
const membre = (f: Family) => (p: Product) => (p.category === f.cat || (f.slug === "bose" && p.category === "enceintes")) && (f.pouces ? pouces(p.name, f.cat) === f.pouces : f.match.test(p.name));
// Membres d'une famille dans une liste de fiches (lib/france : la même famille sur la variante France, sans les magasins qui ne livrent pas la France).
export const membresDans = (f: Family, ps: Product[]) => ps.filter(membre(f));
// Une fiche appartient-elle à la famille ? Même règle que members (une seule source : pour une famille de taille, pouces(), jamais le motif du nom).
export const appartient = (f: Family, p: Product) => membre(f)(p);
export const members = (f: Family) => membresDans(f, live());
for (const f of FAMILIES as unknown as Family[]) if (f.nl === false && !FAMILLES_FR.has(f.slug)) throw new Error(`Famille « ${f.slug} » : à ajouter à FAMILLES_FR (config/langues.mjs), elle n’a pas de jumelle néerlandaise.`);
export const families = (FAMILIES as unknown as Family[]).filter((f) => !(NEERLANDAIS && FAMILLES_FR.has(f.slug)) && members(f).length >= 3);
// Ouverture aux moteurs des familles « seuil » (silos TV et Apple, docs/seo/2026-12-17-silos-quand-acheter.md), règle du projet : pas de page indexée sans 30 jours d'historique.
// Comptée sur NOS relevés seulement (les prix d'archive, épars, n'ouvrent rien) : OUVERTURE.stock fiches en stock, OUVERTURE.jours jours entre notre premier relevé
// de la famille et le dernier, et OUVERTURE.longs fiches suivies chacune depuis 30 jours au moins. Sinon : page en ligne, hors index, hors plan du site et hors liens,
// et elle dit depuis quand nous relevons. Elle s'ouvre seule à la première publication qui passe le seuil.
export const OUVERTURE = { stock: 8, jours: 30, longs: 2 };
const J = 864e5, duree = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / J);
export function ouverture(f: Family, ps = members(f)) {
  const debut = ps.map((p) => p.history[0]?.d).filter(Boolean).sort()[0] ?? "", jour = ps.map((p) => p.history.at(-1)?.d).filter(Boolean).sort().at(-1) ?? "";
  // Nos propres relevés (sans les prix d'archive) : la date honnête « relevés chaque jour depuis le … », et la seule base du seuil.
  const propres = (p: Product) => p.history.filter((h) => !h.a), releves = ps.flatMap((p) => propres(p).map((h) => h.d)).sort()[0] ?? "";
  const stock = ps.filter(inStock).length, longs = ps.filter((p) => { const l = propres(p); return l.length > 0 && duree(l[0].d, l.at(-1)!.d) >= OUVERTURE.jours; }).length, jours = releves && jour ? duree(releves, jour) : 0;
  return { debut, releves, jour, stock, longs, jours, ok: !f.seuil || (stock >= OUVERTURE.stock && jours >= OUVERTURE.jours && longs >= OUVERTURE.longs) };
}
export const ouverte = (f: Family) => ouverture(f).ok;
// Familles ouvertes aux moteurs : les seules qui reçoivent des liens (menu, accueil, fiches, marques, recherche), comme le plan du site.
let ouv: Family[] | null = null;
export const ouvertes = () => ouv ??= families.filter(ouverte);
// Au plus bas connu d'abord, puis les modèles les plus récents.
const num = (id: string) => Number(id.match(/\d+$/)?.[0] ?? 0);
// Modèles récents d'abord ; à modèle égal, du moins cher au plus cher.
export const rows = (f: Family) => { const ms = members(f), base = (n: string) => n.replace(/ \d+ (Go|To|mm).*$/i, ""), top = (p: { name: string }) => Math.max(...ms.filter((x) => base(x.name) === base(p.name)).map((x) => num(x.id)));
  // « Au plus bas » n'a de sens qu'après deux semaines de relevés : avant, le plus bas connu est le prix du jour.
  return ms.map(withVerdict).map((p) => { const all = p.history, lo = Math.min(...all.map((h) => h.p)), low = all.findLast((h) => h.p === lo)!; return { p, lo, low, stock: inStock(p), gap: lo ? p.v.current / lo - 1 : 0, known: Date.parse(all.at(-1)!.d) - Date.parse(all[0].d) >= 14 * 864e5 }; })
  .sort((a, b) => Number(b.stock) - Number(a.stock) || Number(b.known && b.gap < 0.005) - Number(a.known && a.gap < 0.005) || top(b.p) - top(a.p) || a.p.v.current - b.p.v.current); };
export type Row = ReturnType<typeof rows>[number]; export type { Product };
