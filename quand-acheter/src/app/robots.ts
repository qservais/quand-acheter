export const dynamic = "force-static";
import type { MetadataRoute } from "next";
import { SITE_URL } from "../../config/site.mjs";
import { LANGUE } from "@/lib/langue";
export default function robots(): MetadataRoute.Robots { return { rules: { userAgent: "*", allow: "/", disallow: "/api/bol" }, sitemap: LANGUE === "fr" ? [`${SITE_URL}/sitemap.xml`, `${SITE_URL}/fr/sitemap.xml`] : `${SITE_URL}/sitemap.xml` }; }
