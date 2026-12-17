// Articles des silos « quand acheter » TV et Apple (docs/seo/2026-12-17-silos-quand-acheter.md). Texte sans chiffre ; les chiffres sont dans le bloc
// de données du guide (src/components/BlocSilos.tsx, champ « donnees »), recalculés à chaque publication. Site belge en français seulement (config/langues.mjs, GUIDES_FR).
import type { Guide } from "./guides";
import { CES_SOURCE } from "../../config/tv-cycle.mjs";
import { blocOk } from "./soldes-silo";
import { paires } from "./tv-silo";
export const SILOS: Guide[] = [
  { slug: "tv-attendre-ces-nouveaux-modeles", topic: "Image", cat: "televiseurs", short: "TV : attendre le CES ?", title: "TV : faut-il attendre le CES et les nouveaux modèles {an} ?", updated: "2026-12-17", annuel: true, silo: "tv", donnees: "ces",
    description: "Les téléviseurs de l’année sont annoncés au CES début janvier et arrivent en magasin au printemps. Nos relevés mesurent l’écart de prix entre les deux générations, série par série.",
    answer: "Attendre le CES ne fait pas baisser les prix tout de suite : les nouveaux modèles y sont seulement annoncés, puis arrivent en magasin au printemps. Pour payer moins, visez la gamme de l’année précédente tant qu’elle reste en stock ; pour le dernier modèle, attendez sa première baisse.",
    sections: [
      { h: "Ce qui se passe au CES", p: ["Le CES de Las Vegas ouvre l’année, début janvier. La plupart des fabricants de téléviseurs y présentent leurs nouvelles séries : noms, tailles, nouveautés d’image. Les prix belges et les dates de mise en vente viennent plus tard."] },
      { h: "Quand les nouveaux modèles arrivent en magasin", p: ["Les nouvelles séries arrivent en général entre mars et juin, pas toutes les tailles en même temps. Pendant ce temps, la série de l’année précédente reste en vente et les marchands la baissent pour vider leurs stocks."] },
      { h: "Ce que vaut l’attente", p: ["Le tableau compare, pour chaque série et chaque taille vendues dans les deux générations, le prix du jour de la plus récente et de celle d’avant. Il se met à jour à chaque relevé : à l’arrivée des modèles de l’année, une nouvelle génération y entre."] },
      { h: "Que faire selon votre cas", p: ["Votre téléviseur fonctionne et vous voulez le dernier modèle : attendez sa mise en vente au printemps, puis sa première baisse, souvent au Black Friday suivant.", "Vous devez remplacer votre téléviseur maintenant : prenez la série de l’année précédente, en comparant son prix du jour avec son plus bas relevé sur la fiche."] }],
    sources: [CES_SOURCE] },
];
// Ouvert aux moteurs : les articles du silo soldes selon leur bloc (lib/soldes-silo), l'article CES seulement avec assez de paires mesurées (lib/tv-silo, PAIRES_MIN).
export const guideOk = (g: Guide) => blocOk(g.bloc) && (g.donnees !== "ces" || paires().ok);
