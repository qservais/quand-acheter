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
// EMPLACEMENT RÉSERVÉ « mazout » (page /quand-acheter/mazout/, une seule case, mobile et ordinateur) : Octa+ via Daisycon (campagne 13035).
// À remplir après l'inscription Daisycon et l'acceptation d'Octa+ (rien n'est affiché tant que l'offre est en commentaire) :
//   { emplacements: ["mazout"], du: "2027-01-01", au: "2027-12-31", etiquette: "Partenaire · Mazout", titre: "Commander son mazout chez Octa+",
//     detail: "Prix du jour en ligne, livraison partout en Belgique", lien: "https://…lien Daisycon…", marchand: "Octa+" },
export const PROMOS = [
  { emplacements: ["accueil", "rayon", "fiche"], du: "2026-12-07", au: "2027-12-31",
    accroche: "dès 1,95 €", sous: "sans contrat, prépayé", etiquette: "Partenaire · eSIM voyage", titre: "Internet à l’étranger, dans plus de 190 pays",
    detail: "Code QR reçu tout de suite, zéro frais d’itinérance", image: "/bannieres/esim.svg",
    lien: "https://www.awin1.com/cread.php?awinmid=107814&awinaffid=3171293&ued=https%3A%2F%2Fsimbye.com%2Ffr", marchand: "Simbye", bouton: "Voir les forfaits" },
];
