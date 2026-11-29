export const dynamic = "force-static";
import type { MetadataRoute } from "next";
import { SITE_URL } from "../../config/site.mjs";
import { allProducts, categories, withVerdict } from "@/lib/data";
export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string) => `${SITE_URL}${p}`;
  return [
    { url: u("/"), changeFrequency: "daily", priority: 1 }, { url: u("/calendrier") }, { url: u("/contact") }, { url: u("/confidentialite") }, { url: u("/black-friday"), changeFrequency: "daily" },
    ...categories.map((c) => ({ url: u(`/meilleur-moment-pour-acheter/${c.slug}`), changeFrequency: "daily" as const })),
    ...allProducts().map(withVerdict).filter((p) => p.v.days >= 30).map((p) => ({ url: u(`/produit/${p.slug}`), lastModified: p.lastSeen, changeFrequency: "daily" as const })),
  ];
}
