export const dynamic = "force-static";
import type { MetadataRoute } from "next";
import { SITE_URL } from "../../config/site.mjs";
import { SITE_FR } from "../../config/langues.mjs";
// Le plan du site /fr/ n'existe que sur quandacheter.com : on regarde l'adresse du site, pas la langue, pour que wanneerkopen.com ne l'annonce jamais.
export default function robots(): MetadataRoute.Robots { return { rules: { userAgent: "*", allow: "/", disallow: "/api/bol" }, sitemap: SITE_URL === SITE_FR ? [`${SITE_URL}/sitemap.xml`, `${SITE_URL}/fr/sitemap.xml`] : `${SITE_URL}/sitemap.xml` }; }
