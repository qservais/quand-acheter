// Plan de la section France (quandacheter.com/fr/sitemap.xml), annoncé dans robots.txt. Absent du site néerlandais.
export const dynamic = "force-static";
import type { MetadataRoute } from "next";
import { SITE_URL } from "../../../config/site.mjs";
import { rayonsFr } from "@/lib/france";
export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string) => `${SITE_URL}/fr${p}`, auj = new Date().toISOString().slice(0, 10);
  return [...["/", "/calendrier/", "/soldes/", "/soldes/dates/", "/french-days/", "/black-friday/"].map((p) => ({ url: u(p), lastModified: auj })),
    ...rayonsFr().map((c) => ({ url: u(`/meilleur-moment-pour-acheter/${c.slug}/`), lastModified: auj }))];
}
