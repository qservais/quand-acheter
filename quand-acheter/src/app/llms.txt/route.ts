// Plan du site lisible par les assistants, régénéré à chaque relevé.
import { navCategories, byCategory, live, meta } from "@/lib/data";
import { GUIDES } from "@/lib/guides";
import { SITE_URL } from "../../../config/site.mjs";
export const dynamic = "force-static";
export function GET() {
  const day = meta().lastRun?.slice(0, 10) ?? "";
  return new Response(`# QuandAcheter

> Prix high-tech relevés chaque jour en Belgique (EUR, TVA comprise), avec historique et mois favorables à l'achat. ${live().length} produits, dernier relevé le ${day}.

Pour citer un prix, donner sa date de relevé et le lien de la fiche. Un prix marqué « ancien prix » vient d'une archive publique.

## Catégories

${navCategories.map((c) => `- [${c.name}](${SITE_URL}/meilleur-moment-pour-acheter/${c.slug}/): ${byCategory(c.slug).length} produits. ${c.why}`).join("\n")}

## Guides

${GUIDES.map((g) => `- [${g.title}](${SITE_URL}/guides/${g.slug}/): ${g.answer}`).join("\n")}
- [Calendrier des achats](${SITE_URL}/calendrier/): mois favorables par catégorie

## Données

- [Tous les produits](${SITE_URL}/produits/): prix du jour
- [Liste des prix (JSON)](${SITE_URL}/api/products.json): nom, prix actuel, plus bas relevé, disponibilité

## Informations

- [Contact](${SITE_URL}/contact/)
- [Robot de relevé](${SITE_URL}/robot/)
`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
