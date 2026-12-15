// Index léger utilisé par l'extension navigateur (généré au build, servi en statique). url : lien rémunéré vers le magasin, sinon null.
import { buyUrl, live, withVerdict } from "@/lib/data";
export const dynamic = "force-static";
export function GET() {
  const items = live().map(withVerdict).map((p) => ({ url: buyUrl(p), gtin: p.gtin, name: p.name, slug: p.slug,
    price: p.v.current, min: p.v.minAll, label: p.v.label, tone: p.v.tone, days: p.v.days, stock: !!p.history.at(-1)!.s }));
  return Response.json({ updated: new Date().toISOString(), items });
}
