import { live } from "@/lib/data";
import { rayonA } from "@/lib/assistant";
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => [...new Set(live().map((p) => p.category))].map((c) => ({ cat: `${c}.json` }));
// Assistant d'achat : un rayon (produits en stock chez nos partenaires, filtres, meilleur moment), chargé quand le visiteur en parle.
export async function GET(_: Request, { params }: { params: Promise<{ cat: string }> }) {
  return Response.json(rayonA((await params).cat.replace(/\.json$/, "")));
}
