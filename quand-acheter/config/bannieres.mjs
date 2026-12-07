// Bannières (ordinateur seulement). Chaque emplacement fait défiler quatre cases : les plus fortes baisses du moment,
// et les offres listées ici (cartes SIM, abonnements, promotions d'un marchand partenaire…), entre leurs dates incluses.
// Offre « case » : elle prend une des quatre places du défilement, avec le même dessin que les baisses.
//   { emplacements: ["accueil", "rayon", "fiche"], du: "2026-12-10", au: "2026-12-31",
//     accroche: "5 €/mois", sous: "sans engagement", etiquette: "Carte SIM", titre: "20 Go en 4G/5G, appels illimités",
//     detail: "Activation en ligne, garder son numéro", image: "https://…/logo.png", lien: "https://…", marchand: "Simbye", bouton: "Voir l’offre" }
// Offre « pleine » (image: une bannière 1200 × 200 prête à l'emploi) : avec pleine: true, elle remplace tout le défilement.
// marchand renseigné = lien affilié : rel « sponsored », clics comptés dans le pilote.
// Plus tard, un emplacement publicitaire (AdSense…) demandera aussi le bandeau de consentement et la politique de confidentialité.
export const PROMOS = [];
