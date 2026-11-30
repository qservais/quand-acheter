// Nom et prix par fiche, pour /api/bol : petit, donc rapide à lire.
import { live } from "@/lib/data";
export const dynamic = "force-static";
export function GET() { return Response.json(Object.fromEntries(live().map((p) => [p.slug, p.gtin ? [p.name, p.history.at(-1)!.p, p.gtin] : [p.name, p.history.at(-1)!.p]]))); }
