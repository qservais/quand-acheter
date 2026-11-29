import { deals } from "@/lib/deals";
import { eur, meta } from "@/lib/data";
import { SITE_NAME, SITE_URL } from "../../../config/site.mjs";
export const dynamic = "force-static";
const x = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export function GET() {
  const at = new Date(meta().lastRun ?? 0).toUTCString();
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${SITE_NAME} : les vraies baisses</title><link>${SITE_URL}/baisses/</link><atom:link href="${SITE_URL}/baisses.xml" rel="self" type="application/rss+xml"/><description>Produits high-tech au plus bas prix connu en Belgique.</description><language>fr-be</language><lastBuildDate>${at}</lastBuildDate>
${deals.slice(0, 40).map(({ p, d }) => `<item><title>${x(`${p.name} : ${eur(p.v.current)} (−${Math.round(d.off * 100)} %)`)}</title><link>${SITE_URL}/produit/${p.slug}/</link><guid isPermaLink="false">${p.id}-${p.v.current}</guid><pubDate>${new Date(p.lastSeen).toUTCString()}</pubDate><description>${x(`Au plus bas connu. Prix médian connu : ${eur(d.median)}.`)}</description></item>`).join("\n")}
</channel></rss>`, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
