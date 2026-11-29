// Plan du site lisible par les assistants, régénéré à chaque relevé.
import { navCategories, byCategory, live, meta } from "@/lib/data";
import { families } from "@/lib/families";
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

## Quand acheter

${families.map((x) => `- [Quand acheter ${x.one} ?](${SITE_URL}/quand-acheter/${x.slug}/): ${x.answer}`).join("\n")}

## Guides

${GUIDES.map((g) => `- [${g.title}](${SITE_URL}/guides/${g.slug}/): ${g.answer}`).join("\n")}
- [Calendrier des achats](${SITE_URL}/calendrier/): mois favorables par catégorie

## Données

- [Baisses vérifiées](${SITE_URL}/baisses/): produits au plus bas prix connu
- [Baromètre](${SITE_URL}/barometre/): part des produits au plus bas, par rayon
- [Tous les produits](${SITE_URL}/produits/): prix du jour
- [Liste des prix (JSON)](${SITE_URL}/api/products.json): nom, prix actuel, plus bas relevé, disponibilité

## Informations

- [Contact](${SITE_URL}/contact/)
- [Robot de relevé](${SITE_URL}/robot/)
`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
