// Articles des silos « quand acheter » TV et Apple (docs/seo/2026-12-17-silos-quand-acheter.md). Texte sans chiffre ; les chiffres sont dans le bloc
// de données du guide (src/components/BlocSilos.tsx, champ « donnees »), recalculés à chaque publication. Site belge en français seulement (config/langues.mjs, GUIDES_FR).
import type { Guide } from "./guides";
import { CES_SOURCE } from "../../config/tv-cycle.mjs";
import { paires } from "./tv-silo";
export const SILOS: Guide[] = [
  // Angle propre : le CALENDRIER (annonce au CES, arrivée en magasin, moments où l'ancienne gamme baisse), daté dans le bloc de données.
  // Le conseil « faut-il prendre la gamme d'avant ? » est celui du guide televiseur-annee-precedente, vers lequel ce guide renvoie.
  { slug: "tv-attendre-ces-nouveaux-modeles", topic: "Image", cat: "televiseurs", short: "TV : le calendrier du CES", title: "TV {an} : faut-il attendre le CES ?", updated: "2026-12-22", annuel: true, silo: "tv", donnees: "ces",
    description: "CES début janvier, arrivée en magasin au printemps, soldes : le calendrier des téléviseurs et l’écart de prix mesuré entre les deux gammes.",
    answer: "Le CES annonce les nouveaux téléviseurs début janvier, sans prix ni date de vente. Ils arrivent en magasin en général entre mars et juin, taille par taille. Attendre le CES ne change donc pas les prix de janvier : ce sont les soldes qui les font bouger.",
    resume: ["Début janvier : le CES annonce les nouvelles séries, sans prix ni date de vente.", "Janvier : ce sont les soldes qui font bouger les prix, sur la gamme en vente.", "Mars à juin : les nouvelles séries arrivent en magasin, taille par taille.", "L’écart : le tableau compare le prix du jour des deux générations, série par série."],
    sections: [
      { h: "Début janvier : le CES annonce, il ne vend pas", p: ["Le CES de Las Vegas ouvre l’année. La plupart des fabricants de téléviseurs y présentent leurs nouvelles séries : noms, tailles, nouveautés d’image. Les prix belges et les dates de mise en vente viennent plus tard."] },
      { h: "Janvier : les soldes, pas le CES", p: ["Les soldes d’hiver commencent quelques jours avant ou pendant le CES. Ce sont eux qui font baisser les prix de janvier, sur la gamme en vente, pas l’annonce des nouveaux modèles."] },
      { h: "Mars à juin : les nouveaux modèles arrivent en magasin", p: ["En règle générale, les nouvelles séries arrivent entre mars et juin, pas toutes les tailles en même temps. Tant qu’une taille de la nouvelle série n’est pas en vente, la même taille de l’ancienne série reste la seule disponible."] },
      { h: "L’écart mesuré entre les deux gammes", p: ["Le tableau compare, pour chaque série et chaque taille vendues dans les deux générations, le prix du jour de la plus récente et de celle d’avant, groupées par années réelles. Il se met à jour à chaque relevé : à l’arrivée des modèles de l’année, une nouvelle génération y entre."] }],
    questions: [{ q: "Quand a lieu le CES 2027 ?", r: "Du 6 au 9 janvier 2027 à Las Vegas." }],
    sources: [CES_SOURCE] },
];
// Ouvert aux moteurs : l'article CES seulement avec assez de paires mesurées (lib/tv-silo, PAIRES_MIN). Le guide « décembre ou janvier » l'est depuis le
// 22 décembre 2026 : son texte ne promet pas de comparaison chiffrée, son bloc dit quand elle manque (src/components/BlocSoldes.tsx).
export const guideOk = (g: Guide) => g.donnees !== "ces" || paires().ok;
