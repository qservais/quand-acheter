import { live, withVerdict, type Product } from "./data";
import { best } from "./offers";
import { split } from "./title";
// Génération précédente : même nom, numéro de génération plus petit, même capacité si possible.
const clean = (p: Product) => split(p.name, p.brand).base.replace(/\s*\((?:20\d\d)[^)]*\)/g, "").toLowerCase();
const cap = (p: Product) => (p.name.match(/\d+\s?(?:Go|To|GB|TB|mm)\b|cellular|\b[45]G\b/gi) ?? []).join().replace(/\s/g, "").toLowerCase();
// Rayons où le numéro désigne bien une génération.
const SAFE = new Set(["consoles", "smartphones", "ordinateurs-portables", "ecouteurs-casques", "tablettes", "montres-connectees", "enceintes"]);
const GEN = /(?<![\d"])(?<=[a-z\s-])(\d{1,2})(?=[a-z]?\b)(?!\s?(?:"|pouces|mm|go|to|,\d))/g;
let idx: Map<string, Product[]> | null = null;
const index = () => idx ??= live().reduce((m, p) => { const k = `${p.category}|${(p.brand ?? "").toLowerCase()}|${clean(p)}`; m.set(k, [...(m.get(k) ?? []), p]); return m; }, new Map<string, Product[]>());
export function previous(p: Product) {
  const b = clean(p); if (!SAFE.has(p.category)) return null;
  for (const m of b.matchAll(GEN)) { const n = Number(m[1]), i = m.index!; if (n < 2) continue;
    for (const d of [1, 2]) { if (n - d < 1) continue; const k = `${p.category}|${(p.brand ?? "").toLowerCase()}|${b.slice(0, i)}${n - d}${b.slice(i + m[1].length)}`, l = index().get(k); if (!l) continue;
      // En vente aujourd’hui seulement, même capacité de préférence, au meilleur prix.
      const on = l.filter((x) => best(x).stock), same = on.filter((x) => cap(x) === cap(p)), pick = (same.length ? same : on).toSorted((x, y) => best(x).price - best(y).price)[0]; if (!pick) continue;
      return { p: withVerdict(pick), same: same.length > 0 }; } }
  return null;
}
