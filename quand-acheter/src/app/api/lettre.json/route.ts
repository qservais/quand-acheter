// Contenu de la lettre du jeudi (scripts/lettre.mjs le lit puis l'envoie par Brevo). Généré au build, servi en statique.
import { lettre } from "@/lib/lettre";
import { meta } from "@/lib/data";
import { SITE_URL } from "../../../../config/site.mjs";
export const dynamic = "force-static";
export function GET() {
  return Response.json({ jour: meta().lastRun?.slice(0, 10) ?? "", site: SITE_URL, univers: lettre().map((u) => ({ ...u, items: u.items.map((x) => ({ ...x, url: `${SITE_URL}/produit/${x.slug}/` })) })) });
}
