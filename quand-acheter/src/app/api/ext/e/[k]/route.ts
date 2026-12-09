// Extension Chrome : produits par début d'empreinte du code EAN (00 à ff). Voir src/lib/extension.ts.
import { fichierEan } from "@/lib/extension";
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => Array.from({ length: 256 }, (_, k) => ({ k: `${k.toString(16).padStart(2, "0")}.json` }));
export async function GET(_: Request, { params }: { params: Promise<{ k: string }> }) { return Response.json(fichierEan((await params).k.slice(0, 2))); }
