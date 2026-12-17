// Plan du site lisible par les assistants, régénéré à chaque relevé.
import { navCategories, byCategory, live, meta } from "@/lib/data";
import { indexees } from "@/lib/indexee";
const families = indexees();
import { kind, price } from "@/lib/collections";
import { choix, tranches } from "@/lib/tranches";
import { duels, ready, verdict } from "@/lib/versus";
import { guideOk } from "@/lib/guides-silos";
import { GUIDES } from "@/lib/guides";
import { deals } from "@/lib/deals";
import { rond } from "@/lib/data";
import { SITE_URL } from "../../../config/site.mjs";
export const dynamic = "force-static";
export function GET() {
  const day = meta().lastRun?.slice(0, 10) ?? "";
  return new Response(`# QuandAcheter

> Prix high-tech relevés chaque jour en Belgique (EUR, TVA comprise), avec historique et mois favorables à l'achat. ${live().length} produits, dernier relevé le ${day}.

Pour citer un prix, donner sa date de relevé et le lien de la fiche. Un prix marqué « ancien prix » vient d'une archive publique.

## Meilleurs prix du jour

${deals.slice(0, 25).map(({ p, d }) => `- [${p.name}](${SITE_URL}/produit/${p.slug}/): ${rond(p.v.current)}, ${Math.round(d.off * 100)} % sous le prix habituel`).join("\n")}

## Catégories

${navCategories.map((c) => `- [${c.name}](${SITE_URL}/meilleur-moment-pour-acheter/${c.slug}/): ${byCategory(c.slug).length} produits. ${c.why}`).join("\n")}

## Quand acheter

${families.map((x) => `- [Quand acheter ${x.one} ?](${SITE_URL}/quand-acheter/${x.slug}/): ${x.answer}`).join("\n")}

## Comparer deux modèles

${duels().filter(ready).map((d) => `- [${d.a.full} ou ${d.b.full}](${SITE_URL}/comparer/${d.slug}/): ${verdict(d)}`).join("\n")}

## Quel modèle pour quel budget

${tranches().filter((t) => t.ok).map((t) => { const k = choix(t); return `- [${t.h1}](${SITE_URL}${t.path}): ${k.n} en stock${k.affaire ? `, choix du jour ${k.affaire.name} à ${rond(price(k.affaire))}` : ""}${k.bas ? `, le moins cher ${rond(price(k.bas))}` : ""}`; }).join("\n")}

## Moins de X euros

${kind("budget").map((c) => `- [${c.h1}](${SITE_URL}${c.path}): ${c.items.length} produits en stock`).join("\n")}

## Marques

${kind("marque").map((c) => `- [${c.h1}](${SITE_URL}${c.path}): ${c.items.length} produits`).join("\n")}

## Guides

${GUIDES.filter(guideOk).map((g) => `- [${g.title}](${SITE_URL}/guides/${g.slug}/): ${g.answer} (texte : ${SITE_URL}/md/guides/${g.slug}.md)`).join("\n")}
- [Calendrier des achats](${SITE_URL}/calendrier/): mois favorables par catégorie

## Données

- [Baisses vérifiées](${SITE_URL}/baisses/): produits au plus bas prix connu
- [Écarts entre magasins](${SITE_URL}/moins-cher/): même produit, prix différents
- [Baromètre](${SITE_URL}/barometre/): part des produits au plus bas, par rayon
- [Tous les produits](${SITE_URL}/produits/): prix du jour
- [Toutes les fiches avec prix (texte)](${SITE_URL}/llms-full.txt): une ligne par produit
- [Flux RSS des baisses](${SITE_URL}/baisses.xml): mis à jour à chaque relevé
- [Liste des prix (JSON)](${SITE_URL}/api/products.json): nom, prix actuel, plus bas relevé, disponibilité

## Informations

- [Contact](${SITE_URL}/contact/)
- [Robot de relevé](${SITE_URL}/robot/)
`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
