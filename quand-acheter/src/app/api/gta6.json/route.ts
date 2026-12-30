// Produits pour gta6secretmap.com (config/gta6.mjs : choix, textes et règles). Statique, refait à chaque publication ; CORS ouvert par public/_headers (/api/*).
import { live, withVerdict } from "@/lib/data";
import { best, offers } from "@/lib/offers";
import { langues, LANGUE } from "@/lib/langue";
import { CHOIX, lienAmi, MARCHANDS_AUTORISES, SOURCE } from "../../../../config/gta6.mjs";
import { SITE_URL } from "../../../../config/site.mjs";
export const dynamic = "force-static";
const marque = (u?: string) => u ? `${u}?utm_source=${SOURCE}` : null;
export function GET() {
  // Le site néerlandais publie la même adresse vide : seul quandacheter.com sert ces produits.
  const fiches = new Map((LANGUE as string) === "nl" ? [] : live().map((p) => [p.id, p]));
  const produits = CHOIX.flatMap(({ id, type, plateformes, nom, fr, en }) => {
    const p = fiches.get(id); if (!p || !best(p).stock) return [];
    const chemin = `/produit/${p.slug}/`, l = langues(chemin), { label, tone } = withVerdict(p).v;
    const directes = offers(p).filter((o) => o.stock && MARCHANDS_AUTORISES.includes(o.id)).flatMap((o) => { const lien = lienAmi(o.url); return lien ? [{ magasin: o.name, prix: o.price, devise: "EUR", releve: o.date.slice(0, 10), lien }] : []; });
    return [{ id, type, plateformes, nom, texte: { fr, en }, ean: p.gtin, avis: { texte: label, couleur: tone },
      liens: { belgique: marque(SITE_URL + chemin), france: marque(l?.["fr-FR"]), neerlandais: marque(l?.nl) }, offres: directes.sort((a, b) => a.prix - b.prix) }];
  });
  return Response.json({ version: 1, genere: new Date().toISOString(), total: produits.length, produits });
}
