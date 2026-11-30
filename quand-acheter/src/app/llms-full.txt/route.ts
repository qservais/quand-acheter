// Toutes les fiches ouvertes aux moteurs, une ligne chacune, régénérées à chaque relevé.
import { allProducts, meta, navCategories, rond, withVerdict } from "@/lib/data";
import { listed, offers } from "@/lib/offers";
import { SITE_URL } from "../../../config/site.mjs";
export const dynamic = "force-static";
export function GET() {
  const day = meta().lastRun?.slice(0, 10) ?? "", ps = allProducts().filter(listed).map(withVerdict);
  return new Response(`# QuandAcheter : prix par produit

> Prix en Belgique (EUR, TVA comprise), relevé du ${day}. ${ps.length} fiches. Pour citer un prix, donner sa date et le lien de la fiche.

${navCategories.map((c) => { const l = ps.filter((p) => p.category === c.slug); return l.length ? `## ${c.name}\n\nMois favorables : ${c.why}\n\n${l.map((p) => { const o = offers(p).filter((x) => x.stock), lo = Math.min(...p.history.map((h) => h.p)), low = p.history.findLast((h) => h.p === lo)!; return `- [${p.name}](${SITE_URL}/produit/${p.slug}/): ${o.length ? o.map((x) => `${rond(x.price)} chez ${x.name}`).join(", ") : "indisponible"} ; plus bas connu ${rond(lo)} le ${low.d} ; avis : ${p.v.label.toLowerCase()}`; }).join("\n")}\n` : ""; }).filter(Boolean).join("\n")}`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
