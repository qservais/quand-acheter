// Données des Shorts YouTube (scripts/reels.mjs les lit). Générées au build, servies en statique.
import { shorts } from "@/lib/shorts";
import { meta } from "@/lib/data";
import { SITE_URL } from "../../../../config/site.mjs";
export const dynamic = "force-static";
export function GET() {
  return Response.json({ jour: meta().lastRun?.slice(0, 10) ?? "", site: SITE_URL, ...shorts(SITE_URL) });
}
