import { live, withVerdict } from "./data";
import { best } from "./offers";
import { split } from "./title";
// Modèles en vente : toutes les couleurs et capacités d'un même nom, réunies.
const SAFE = new Set(["consoles", "smartphones", "ordinateurs-portables", "ecouteurs-casques", "tablettes", "montres-connectees", "enceintes"]);
type P = ReturnType<typeof withVerdict>;
export type Model = { cat: string; brand: string; base: string; full: string; list: P[]; on: boolean; min: number; low: number; lowDate: string; lead: P; caps: { name: string; min: number; p: P }[] };
const capOf = (p: P) => (p.name.match(/\d+\s?(?:Go|To)\b(?!\/)|\b\d{2}\s?mm\b/gi) ?? []).map((x) => x.replace(/(\d)\s?(Go|To|mm)/i, "$1 $2")).join(" / ");
let cache: Model[] | null = null;
export const all = (): Model[] => cache ??= (() => {
  const m = new Map<string, P[]>(); for (const p of live().map(withVerdict)) { if (!SAFE.has(p.category)) continue; const b = split(p.name, p.brand).base.replace(/\s*\(20\d\d[^)]*\)/g, ""); const k = `${p.category}|${(p.brand ?? "").toLowerCase()}|${b.toLowerCase()}`; m.set(k, [...(m.get(k) ?? []), p]); }
  return [...m.values()].map((l) => { const s = l.toSorted((a, b) => Number(best(b).stock) - Number(best(a).stock) || best(a).price - best(b).price), lead = s.find((p) => p.image) ?? s[0], base = split(lead.name, lead.brand).base.replace(/\s*\(20\d\d[^)]*\)/g, ""), brand = (lead.brand ?? "").replace(/^Soundcore by Anker$/i, "Soundcore"), pts = l.flatMap((p) => p.history), lp = pts.reduce((a, b) => (b.p < a.p ? b : a));
    const caps = new Map<string, P>(); for (const p of s.filter((x) => best(x).stock)) { const c = capOf(p); if (c && !caps.has(c)) caps.set(c, p); }
    return { cat: lead.category, brand, base, full: base.toLowerCase().startsWith(brand.toLowerCase().split(" ")[0]) || /^(redmi|poco|iphone|ipad|macbook|airpods|galaxy|pixel)/i.test(base) ? base : `${brand} ${base}`, list: s, on: best(s[0]).stock, min: best(s[0]).price, low: best(s[0]).stock && best(s[0]).price < lp.p ? best(s[0]).price : lp.p, lowDate: best(s[0]).stock && best(s[0]).price < lp.p ? best(s[0]).date : lp.d, lead, caps: [...caps].map(([name, p]) => ({ name, p, min: best(p).price })).sort((a, b) => a.min - b.min) }; });
})();
