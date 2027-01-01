// Modèles d'un grand rayon que la page n'écrit pas (au-delà de 240) : chargés par les filtres, pour qu'ils portent sur tout le rayon.
import { navCategories } from "@/lib/data";
import { cartesRayon, DANS_LA_PAGE, suiteRayon } from "@/lib/cartes-rayon";
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => navCategories.filter((c) => cartesRayon(c.slug).cartes.length > DANS_LA_PAGE).map((c) => ({ cat: `${c.slug}.json` }));
export async function GET(_: Request, { params }: { params: Promise<{ cat: string }> }) { return Response.json(suiteRayon((await params).cat.replace(/\.json$/, ""))); }
