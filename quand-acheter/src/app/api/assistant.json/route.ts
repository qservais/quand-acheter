import { rayonsA } from "@/lib/assistant";
export const dynamic = "force-static";
// Assistant d'achat : la liste des rayons et leurs mots, pour deviner le rayon d'une phrase (chargé à la première question).
export function GET() { return Response.json(rayonsA()); }
