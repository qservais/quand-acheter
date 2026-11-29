import { eur, inStock, live, navCategories, withVerdict } from "@/lib/data";
import { best } from "@/lib/offers";
import { searchPages } from "@/lib/pages";
export const dynamic = "force-static";
// Index de la recherche, chargé seulement quand on commence à chercher.
export function GET() {
  const items = live().map(withVerdict).sort((a, b) => Number(b.id.match(/\d+$/)![0]) - Number(a.id.match(/\d+$/)![0])).map((p) => { const o = best(p); return { slug: p.slug, name: p.name, price: eur(o.stock ? o.price : p.v.current), cat: navCategories.find((c) => c.slug === p.category)?.name ?? "", stock: o.stock || inStock(p), img: (p.image ?? "").replace("/500x500/", "/300x300/"), via: !o.own && o.stock ? o.name : "" }; });
  return Response.json({ items, pages: searchPages });
}
