export const dynamic = "force-static";
import type { MetadataRoute } from "next";
import { SITE_URL } from "../../config/site.mjs";
export default function robots(): MetadataRoute.Robots { return { rules: { userAgent: "*", allow: "/", disallow: "/api/bol" }, sitemap: `${SITE_URL}/sitemap.xml` }; }
