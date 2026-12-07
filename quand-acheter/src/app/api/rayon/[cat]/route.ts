// Un rayon en petit paquet, pour les suggestions « Pour vous » : chargé par le navigateur seulement
// pour les rayons que le visiteur a déjà consultés (rien n'est envoyé, on télécharge juste ce fichier).
import { live, withVerdict, navCategories } from "@/lib/data";
import { best } from "@/lib/offers";
import { deals } from "@/lib/deals";
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => [...new Set(live().map((p) => p.category))].map((c) => ({ cat: `${c}.json` }));
export async function GET(_: Request, { params }: { params: Promise<{ cat: string }> }) {
  const c = (await params).cat.replace(/\.json$/, "");
  // Produit : [adresse, nom, image, prix, en stock]. Baisse : [adresse, prix habituel, % sous ce prix] (au-delà de 70 %, référence douteuse : écartée).
  const produits = live().filter((p) => p.category === c).map(withVerdict).map((p) => { const o = best(p); return [p.slug, p.name, (p.image ?? "").replace("/500x500/", "/300x300/"), o.stock ? o.price : p.v.current, o.stock ? 1 : 0]; });
  const baisses = deals.filter((x) => x.p.category === c && x.d.off < 0.7).slice(0, 12).map((x) => [x.p.slug, Math.round(x.d.median), Math.round(x.d.off * 100)]);
  return Response.json({ nom: navCategories.find((x) => x.slug === c)?.name ?? "", produits, baisses });
}
