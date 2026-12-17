import { FAMILIES } from "../../config/families.mjs";
import { live, inStock, withVerdict, type Product } from "./data";
import { PAS_NL_FAMILLES } from "../../config/langues.mjs";
export type Family = { slug: string; name: string; one: string; cat: string; match: RegExp; months: number[]; answer: string; points: [string, string][] };
export const members = (f: Family) => live().filter((p) => (p.category === f.cat || (f.slug === "bose" && p.category === "enceintes")) && f.match.test(p.name));
// Code de langue : scripts/nl.mjs traduit ce littéral en "nl" (comme dans lib/langue, pas importée ici : cycle par lib/versus) et garde ceux des comparaisons.
const LANGUE: string = "fr";
// Familles pas encore traduites (config/langues.mjs, PAS_NL_FAMILLES) : absentes du site néerlandais.
export const families = (FAMILIES as unknown as Family[]).filter((f) => members(f).length >= 3 && (LANGUE === "fr" || !PAS_NL_FAMILLES.has(f.slug)));
// Au plus bas connu d'abord, puis les modèles les plus récents.
const num = (id: string) => Number(id.match(/\d+$/)?.[0] ?? 0);
// Modèles récents d'abord ; à modèle égal, du moins cher au plus cher.
export const rows = (f: Family) => { const ms = members(f), base = (n: string) => n.replace(/ \d+ (Go|To|mm).*$/i, ""), top = (p: { name: string }) => Math.max(...ms.filter((x) => base(x.name) === base(p.name)).map((x) => num(x.id)));
  // « Au plus bas » n'a de sens qu'après deux semaines de relevés : avant, le plus bas connu est le prix du jour.
  return ms.map(withVerdict).map((p) => { const all = p.history, lo = Math.min(...all.map((h) => h.p)), low = all.findLast((h) => h.p === lo)!; return { p, lo, low, stock: inStock(p), gap: lo ? p.v.current / lo - 1 : 0, known: Date.parse(all.at(-1)!.d) - Date.parse(all[0].d) >= 14 * 864e5 }; })
  .sort((a, b) => Number(b.stock) - Number(a.stock) || Number(b.known && b.gap < 0.005) - Number(a.known && a.gap < 0.005) || top(b.p) - top(a.p) || a.p.v.current - b.p.v.current); };
export type Row = ReturnType<typeof rows>[number]; export type { Product };
