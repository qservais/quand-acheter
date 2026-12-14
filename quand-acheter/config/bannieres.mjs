// Bannières (ordinateur seulement). Chaque emplacement fait défiler quatre cases : les plus fortes baisses du moment,
// et les offres listées ici (cartes SIM, abonnements, promotions d'un marchand partenaire…), entre leurs dates incluses.
// Offre « case » : elle prend une des quatre places du défilement, avec le même dessin que les baisses.
//   { emplacements: ["accueil", "rayon", "fiche"], du: "2026-12-10", au: "2026-12-31",
//     accroche: "5 €/mois", sous: "sans engagement", etiquette: "Carte SIM", titre: "20 Go en 4G/5G, appels illimités",
//     detail: "Activation en ligne, garder son numéro", image: "https://…/logo.png", lien: "https://…", marchand: "Simbye", bouton: "Voir l’offre" }
// Images : toujours hébergées ici (public/bannieres/), la politique de sécurité du site bloque les images d’autres domaines.
// Offre « pleine » (image: une bannière 1200 × 200 prête à l'emploi) : avec pleine: true, elle remplace tout le défilement.
// marchand renseigné = lien affilié : rel « sponsored », clics comptés dans le pilote.
// Plus tard, un emplacement publicitaire (AdSense…) demandera aussi le bandeau de consentement et la politique de confidentialité.
// Simbye (Awin 107814, inscrit le 7 décembre 2026) : eSIM de voyage. Prix « dès 1,95 € » repris du site Simbye (titre de simbye.com/fr).
// Visuel eSIM maison (public/bannieres/esim.svg), préféré au logo Simbye par le propriétaire (10/12/2026).
// Awin n’a pas de bannière Simbye en français (seulement anglais et allemand) : on garde notre case en français.
// Page mazout et offres hors shopping (énergie, crédit…) : config/partenaires.mjs (carte « Bon à savoir »).
export const PROMOS = [
  // Joybuy (Awin 123930) : campagne de Noël, coupons −10 € dès 59 € et −40 € dès 199 € sur une sélection, du 1er au 24 décembre 2026 (mail Awin du 14/12).
  { emplacements: ["accueil", "rayon", "fiche", "grille"], du: "2026-12-14", au: "2026-12-24",
    accroche: "jusqu’à −40 €", sous: "coupons de Noël", etiquette: "Partenaire · jusqu’au 24 déc.", titre: "Joybuy : −10 € dès 59 €, −40 € dès 199 €",
    detail: "Sur une sélection high-tech, jouets, beauté, électroménager", image: "/bannieres/cadeau.svg",
    lien: "https://www.awin1.com/cread.php?awinmid=123930&awinaffid=3171293&ued=https%3A%2F%2Fwww.joybuy.nl%2Fcampaign%2Factive%2F2kjmE7bfrcXeqLk9WdC9ec9EwN6s", marchand: "Joybuy", bouton: "Voir les coupons", pays: ["BE"],
    nl: { accroche: "tot −40 €", sous: "kerstcoupons", etiquette: "Partner · tot 24 dec.", titre: "Joybuy: −10 € vanaf 59 €, −40 € vanaf 199 €",
      detail: "Op geselecteerde elektronica, speelgoed, beauty en huishouden", bouton: "Bekijk de coupons" } },
  // Moins mise en avant à la demande du propriétaire (14/12/2026) : plus dans les fiches ni dans les grilles de produits.
  { emplacements: ["accueil", "rayon"], du: "2026-12-07", au: "2027-12-31",
    accroche: "dès 1,95 €", sous: "sans contrat, prépayé", etiquette: "Partenaire · eSIM voyage", titre: "Internet à l’étranger, dans plus de 190 pays",
    detail: "Code QR reçu tout de suite, sans frais d’itinérance", image: "/bannieres/esim.svg",
    lien: "https://www.awin1.com/cread.php?awinmid=107814&awinaffid=3171293&ued=https%3A%2F%2Fsimbye.com%2Ffr", marchand: "Simbye", bouton: "Voir les forfaits" },
];
