import { GUIDES } from "@/lib/guides";
import { nextBlackFriday, nextSales } from "@/lib/events";
export const dynamic = "force-static";
// Assistant d'achat (functions/api/assistant-ia.js) : nos guides et les dates connues, pour répondre aux questions générales sans rien inventer.
export function GET() {
  const s = nextSales();
  return Response.json({
    faits: { jour: new Date().toISOString().slice(0, 10), soldes: { nom: s.name, du: s.from, au: s.to }, black_friday: nextBlackFriday() },
    guides: GUIDES.map((g) => ({ s: g.slug, t: g.title, c: g.cat ?? null, r: g.answer.slice(0, 300) })),
  });
}
