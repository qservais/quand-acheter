import { inStock, navCategories, withVerdict } from "@/lib/data";
import { best } from "@/lib/offers";
import { offreFiable } from "@/lib/prix-fiable";
import { groupe } from "@/lib/variantes";
import { searchPages } from "@/lib/pages";
import { empreinte, fichesIndex } from "@/lib/index-lignes";
import { marqueDe } from "@/lib/marque";
import { court, photoCourte, type Compact, type Ligne } from "@/lib/index-recherche";
export const dynamic = "force-static";
// Index de la recherche, chargé seulement quand on commence à chercher.
export function GET() {
  const rayons: string[] = [], marques: string[] = [], num = (l: string[], v: string) => { const k = l.indexOf(v); return k >= 0 ? k : l.push(v) - 1; };
  const lignes = fichesIndex().map(withVerdict).map((p): Ligne => { const o = best(p), g = groupe(p); const l: Ligne = [p.name, court(p.name, p.slug), o.stock ? o.price : p.v.current, num(rayons, navCategories.find((c) => c.slug === p.category)?.name ?? ""), o.stock && offreFiable(p, o) ? 2 : o.stock || inStock(p) ? 1 : 0, photoCourte((p.image ?? "").replace("/500x500/", "/300x300/")), !o.own && o.stock ? o.name : "", num(marques, marqueDe(p) ?? ""), Math.round((p.v.current / Math.max(...p.history.map((h) => h.p)) - 1) * 1000)];
    if (g) l.push(g.id, g.base); return l; });
  return Response.json({ v: empreinte(), rayons, slugs: rayons.map((n) => navCategories.find((c) => c.name === n)?.slug ?? ""), marques, lignes, pages: searchPages } satisfies Compact);
}
