import { demandes } from "@/lib/demandes";
import { live } from "@/lib/data";
export const dynamic = "force-static";
// État public des demandes : identifiant de fiche seulement, aucune donnée sur les visiteurs.
export function GET() {
  const out: Record<string, { s: string; r?: string; slug?: string }> = {};
  for (const p of live()) out[p.id] = { s: "suivi", slug: p.slug };
  for (const [k, v] of Object.entries(demandes())) out[k] ??= { s: v.s, r: v.r, slug: v.slug };
  return Response.json(out);
}
