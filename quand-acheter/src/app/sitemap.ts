import { listed } from "@/lib/offers";
export const dynamic = "force-static";
import type { MetadataRoute } from "next";
import { SITE_URL } from "../../config/site.mjs";
import { allProducts, categories, meta } from "@/lib/data";
import { families } from "@/lib/families";
import { collections } from "@/lib/collections";
import { duels } from "@/lib/versus";
import { GUIDES } from "@/lib/guides";
export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string) => `${SITE_URL}${p}/`, last = meta().lastRun;
  return [{ url: u(""), lastModified: last }, { url: u("/produits"), lastModified: last }, { url: u("/calendrier") }, { url: u("/baisses"), lastModified: last }, { url: u("/barometre"), lastModified: last }, { url: u("/guides") }, { url: u("/contact") }, { url: u("/mentions-legales") },
    { url: u("/quand-acheter"), lastModified: last }, ...families.map((x) => ({ url: u(`/quand-acheter/${x.slug}`), lastModified: last })),
    ...["/moins-cher", "/cyber-monday", "/soldes", "/idees-cadeaux", "/comparer", "/marque", "/ajouter"].map((x) => ({ url: u(x), lastModified: last })), ...collections().filter((c) => c.ok).map((c) => ({ url: SITE_URL + c.path, lastModified: last })), ...duels().map((d) => ({ url: u(`/comparer/${d.slug}`), lastModified: last })),
    ...GUIDES.map((g) => ({ url: u(`/guides/${g.slug}`), lastModified: g.updated })),
    ...categories.map((c) => ({ url: u(`/meilleur-moment-pour-acheter/${c.slug}`), lastModified: last })),
    ...allProducts().filter(listed).map((p) => ({ url: u(`/produit/${p.slug}`), lastModified: p.lastSeen }))];
}
