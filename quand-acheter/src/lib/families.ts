import { FAMILIES } from "../../config/families.mjs";
import { live, inStock, withVerdict, type Product } from "./data";
export type Family = { slug: string; name: string; one: string; cat: string; match: RegExp; months: number[]; answer: string; points: [string, string][] };
export const members = (f: Family) => live().filter((p) => (p.category === f.cat || (f.slug === "bose" && p.category === "enceintes")) && f.match.test(p.name));
export const families = (FAMILIES as unknown as Family[]).filter((f) => members(f).length >= 3);
// Prix actuel et plus bas connu de chaque modèle, les baisses les plus fortes d'abord.
export const rows = (f: Family) => members(f).map(withVerdict).map((p) => { const all = p.history, lo = Math.min(...all.map((h) => h.p)), low = all.findLast((h) => h.p === lo)!; return { p, lo, low, stock: inStock(p), gap: lo ? p.v.current / lo - 1 : 0, known: all.length > 1 }; })
  .sort((a, b) => Number(b.stock) - Number(a.stock) || Number(b.known) - Number(a.known) || a.gap - b.gap);
export type Row = ReturnType<typeof rows>[number]; export type { Product };
