import { eur, inStock, live, navCategories, withVerdict } from "@/lib/data";
import { best } from "@/lib/offers";
import { groupe } from "@/lib/variantes";
import { searchPages } from "@/lib/pages";
export const dynamic = "force-static";
// Numéro de fiche Coolblue : les plus grands sont les plus récents.
const neuf = (id: string) => (id.startsWith("coolblue-") ? Number(id.slice(9)) : 0);
// Index de la recherche, chargé seulement quand on commence à chercher.
export function GET() {
  const items = live().map(withVerdict).sort((a, b) => neuf(b.id) - neuf(a.id)).map((p) => { const o = best(p), g = groupe(p); return { ...(g ? { g: g.id, gb: g.base } : {}), slug: p.slug, name: p.name, price: eur(o.stock ? o.price : p.v.current), p: o.stock ? o.price : p.v.current, cat: navCategories.find((c) => c.slug === p.category)?.name ?? "", stock: o.stock || inStock(p), img: (p.image ?? "").replace("/500x500/", "/300x300/"), via: !o.own && o.stock ? o.name : "", b: p.brand ?? "", d: Math.round((p.v.current / Math.max(...p.history.map((h) => h.p)) - 1) * 1000) }; });
  return Response.json({ items, pages: searchPages });
}
