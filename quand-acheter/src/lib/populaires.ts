import fs from "node:fs";
import path from "node:path";
import { allProducts, type Product } from "./data";
// « Parmi les plus regardés du rayon cette semaine » : les 3 fiches les plus vues de chaque rayon sur 7 jours, avec au moins 3 pages vues
// (vraies visites, data/populaires.json écrit par scripts/populaires.mjs à chaque publication). Sans le fichier : aucune pastille.
// Calculé une fois pour toute la construction, pas pour chaque fiche.
const MIN = 3, PAR_RAYON = 3;
let ids: Set<string> | null = null;
function calculer(): Set<string> {
  const s = new Set<string>();
  let vues: Record<string, number> = {};
  try { vues = JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "populaires.json"), "utf8")).vues ?? {}; } catch { return s; }
  const parRayon = new Map<string, [string, number][]>();
  for (const p of allProducts()) {
    const n = vues[p.slug.match(/-(s?\d{4,})$/)?.[1] ?? p.slug] ?? 0;
    if (n < MIN) continue;
    const l = parRayon.get(p.category) ?? []; l.push([p.id, n]); parRayon.set(p.category, l);
  }
  for (const l of parRayon.values()) for (const [id] of l.sort((a, b) => b[1] - a[1]).slice(0, PAR_RAYON)) s.add(id);
  return s;
}
export const populaire = (p: Product): boolean => (ids ??= calculer()).has(p.id);
