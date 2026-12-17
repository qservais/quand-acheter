// Articles des silos « quand acheter » TV et Apple (docs/seo/2026-12-17-silos-quand-acheter.md). Texte sans chiffre ; les chiffres sont dans le bloc
// de données du guide (src/components/BlocSilos.tsx, champ « donnees »), recalculés à chaque publication. Site belge en français seulement (config/langues.mjs, GUIDES_FR).
import type { Guide } from "./guides";
import { CES_SOURCE } from "../../config/tv-cycle.mjs";
import { blocOk } from "./soldes-silo";
import { paires } from "./tv-silo";
export const SILOS: Guide[] = [
  // Angle propre : le CALENDRIER (annonce au CES, arrivée en magasin, moments où l'ancienne gamme baisse), daté dans le bloc de données.
  // Le conseil « faut-il prendre la gamme d'avant ? » est celui du guide televiseur-annee-precedente, vers lequel ce guide renvoie.
  { slug: "tv-attendre-ces-nouveaux-modeles", topic: "Image", cat: "televiseurs", short: "TV : le calendrier du CES", title: "TV {an} : attendre le CES ? Le calendrier des nouveaux modèles", updated: "2026-12-17", annuel: true, silo: "tv", donnees: "ces",
    description: "Annonce au CES début janvier, arrivée en magasin au printemps, soldes et fins de série : les dates de l’année des téléviseurs, et l’écart de prix mesuré entre les deux gammes.",
    answer: "Le CES annonce les nouveaux téléviseurs début janvier, sans prix ni date de vente. Ils arrivent en magasin en général entre mars et juin, taille par taille. Attendre le CES ne change donc pas les prix de janvier : ce sont les soldes qui les font bouger.",
    sections: [
      { h: "Début janvier : le CES annonce, il ne vend pas", p: ["Le CES de Las Vegas ouvre l’année. La plupart des fabricants de téléviseurs y présentent leurs nouvelles séries : noms, tailles, nouveautés d’image. Les prix belges et les dates de mise en vente viennent plus tard."] },
      { h: "Janvier : les soldes, pas le CES", p: ["Les soldes d’hiver commencent quelques jours avant ou pendant le CES. Ce sont elles qui baissent les prix de janvier, sur la gamme en vente, pas l’annonce des nouveaux modèles."] },
      { h: "Mars à juin : les nouveaux modèles arrivent en magasin", p: ["En règle générale, les nouvelles séries arrivent entre mars et juin, pas toutes les tailles en même temps. Tant qu’une taille de la nouvelle série n’est pas en vente, la même taille de l’ancienne série reste la seule disponible."] },
      { h: "L’écart mesuré entre les deux gammes", p: ["Le tableau compare, pour chaque série et chaque taille vendues dans les deux générations, le prix du jour de la plus récente et de celle d’avant, groupées par années réelles. Il se met à jour à chaque relevé : à l’arrivée des modèles de l’année, une nouvelle génération y entre."] }],
    sources: [CES_SOURCE] },
];
// Ouvert aux moteurs : les articles du silo soldes selon leur bloc (lib/soldes-silo), l'article CES seulement avec assez de paires mesurées (lib/tv-silo, PAIRES_MIN).
export const guideOk = (g: Guide) => blocOk(g.bloc) && (g.donnees !== "ces" || paires().ok);
