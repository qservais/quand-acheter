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
// Ciblage : rayons (slugs) et/ou univers (noms de lib/data, groupe) où l'offre passe, dans le défilement, les cases de grille et les espaces
// publicitaires (lib/regie). Une offre sans rayons ni univers passe partout ; l'accueil (pas de rayon) accepte toutes les offres.
// Un annonceur n'apparaît qu'une fois par page (grille, puis défilement, puis espace publicitaire).
// LG n'est pas ici : sa campagne de Noël passe seulement par les espaces publicitaires (CAMPAGNES ci-dessous), ciblée par rayon et par fiche.
// Simbye (Awin 107814, inscrit le 7 décembre 2026) : eSIM de voyage. Prix « dès 1,95 € » repris du site Simbye (titre de simbye.com/fr).
// Visuel eSIM maison (public/bannieres/esim.svg), préféré au logo Simbye par le propriétaire (10/12/2026).
// Awin n’a pas de bannière Simbye en français (seulement anglais et allemand) : on garde notre case en français.
// Page mazout et offres hors shopping (énergie, crédit…) : config/partenaires.mjs (carte « Bon à savoir »).
export const PROMOS = [
  // Acer BE (Awin 63342) : offres de Noël de sa boutique belge, « jusqu'à 500 € de remise », fin le 5 janvier 2027 à 9 h (relevé sur la page le 23/12/2026).
  // Avant Joybuy : la première offre prend la première case de la grille. Rayons de l'offre seulement ; pas dans les fiches (ne pas détourner l'achat d'une autre marque).
  { emplacements: ["rayon", "grille"], du: "2026-12-23", au: "2027-01-04",
    rayons: ["ordinateurs-portables", "pc-bureau", "ecrans", "projecteurs"],
    accroche: "−500 €", sous: "remise maximale", etiquette: "Partenaire Acer · jusqu’au 4 janv.", titre: "Les offres de Noël de la boutique Acer",
    detail: "Portables, PC, écrans et projecteurs, livraison standard gratuite", image: "/bannieres/acer.svg",
    lien: "https://www.awin1.com/cread.php?awinmid=63342&awinaffid=3171293&ued=https%3A%2F%2Fstore.acer.com%2Ffr-be%2Foffres-speciales", marchand: "Acer", bouton: "Voir les offres", pays: ["BE"] },
  // Joybuy (Awin 123930) : campagne de Noël, coupons −10 € dès 49 € et −49 € dès 199 € sur une sélection, jusqu'au 24 décembre 2026
  // (montants relevés sur la page de la campagne le 15/12). joybuy.nl sert aussi la Belgique : ?language=fr_FR l'ouvre en français.
  // Ciblage : les univers que cite l'offre (high-tech, jouets, beauté, électroménager).
  { emplacements: ["accueil", "rayon", "fiche", "grille"], du: "2026-12-14", au: "2026-12-24",
    univers: ["High-tech", "Jouets", "Soin et beauté", "Gros électroménager", "Maison et cuisine"],
    accroche: "−49 €", sous: "coupon de Noël, jusqu’au 24 déc.", etiquette: "Partenaire Joybuy", titre: "−10 € dès 49 €, −49 € dès 199 €",
    detail: "Sur une sélection high-tech, jouets, beauté, électroménager", image: "/bannieres/joybuy.png",
    lien: "https://www.awin1.com/cread.php?awinmid=123930&awinaffid=3171293&ued=https%3A%2F%2Fwww.joybuy.nl%2Fcampaign%2Factive%2F2kjmE7bfrcXeqLk9WdC9ec9EwN6s%3Flanguage%3Dfr_FR", marchand: "Joybuy", bouton: "Voir les coupons", pays: ["BE"],
    // Test A/B/C dans la grille des rayons (CaseGrille). Clics : data-z « grille-joybuy-A|B|C ».
    // A vitrine (produits Joybuy en photo), B deal du jour (un produit Joybuy en stock, coupon déduit), C coupons géants.
    test: { logo: "/bannieres/joybuy-logo.png", fin: "jusqu’au 24 déc.", coupons: [["−10 €", "dès 49 € d’achat"], ["−49 €", "dès 199 € d’achat"]], paliers: [[49, 10], [199, 49]], vitrine: ["https://image.coolblue.nl/500x500/products/2158047", "https://image.coolblue.nl/500x500/products/507813307", "https://image.coolblue.nl/500x500/products/2213106"],
      a: ["Noël chez Joybuy", "Les coupons sont tombés.", "Jusqu’à −49 €", "Je découvre"], b: ["Deal de Noël", "Le coupon −{0} € fait le reste.", "J’en profite", "Coupon appliqué au panier"], c: ["Coupons de Noël", "Jusqu’au 24 décembre.", "Appliqués au panier", "Voir les coupons"] },
    nl: { accroche: "−49 €", sous: "kerstcoupon, tot 24 dec.", etiquette: "Partner Joybuy", titre: "−10 € vanaf 49 €, −49 € vanaf 199 €",
      detail: "Op geselecteerde elektronica, speelgoed, beauty en huishouden", bouton: "Bekijk de coupons",
      test: { logo: "/bannieres/joybuy-logo.png", fin: "tot 24 dec.", coupons: [["−10 €", "vanaf 49 € aankoop"], ["−49 €", "vanaf 199 € aankoop"]], paliers: [[49, 10], [199, 49]], vitrine: ["https://image.coolblue.nl/500x500/products/2158047", "https://image.coolblue.nl/500x500/products/507813307", "https://image.coolblue.nl/500x500/products/2213106"],
        a: ["Kerst bij Joybuy", "De coupons zijn er.", "Tot −49 €", "Ontdek"], b: ["Kerstdeal", "De coupon van −{0} € doet de rest.", "Profiteer nu", "Coupon toegepast in je winkelmand"], c: ["Kerstcoupons", "Tot 24 december.", "Toegepast in je winkelmand", "Bekijk de coupons"] },
      lien: "https://www.awin1.com/cread.php?awinmid=123930&awinaffid=3171293&ued=https%3A%2F%2Fwww.joybuy.nl%2Fcampaign%2Factive%2F2kjmE7bfrcXeqLk9WdC9ec9EwN6s%3Flanguage%3Dnl_NL" } },
  // Moins mise en avant à la demande du propriétaire (14/12/2026) : plus dans les fiches ni dans les grilles de produits.
  // Ciblage : les rayons de l'équipement de voyage (téléphone, tablette, montre, batterie, routeur, GPS, valise).
  { emplacements: ["accueil", "rayon"], du: "2026-12-07", au: "2027-12-31",
    rayons: ["smartphones", "tablettes", "montres-connectees", "powerbanks", "routeurs", "gps", "valises"],
    accroche: "dès 1,95 €", sous: "sans contrat, prépayé", etiquette: "Partenaire · eSIM voyage", titre: "Internet à l’étranger, dans plus de 190 pays",
    detail: "Code QR reçu tout de suite, sans frais d’itinérance", image: "/bannieres/esim.svg",
    lien: "https://www.awin1.com/cread.php?awinmid=107814&awinaffid=3171293&ued=https%3A%2F%2Fsimbye.com%2Ffr", marchand: "Simbye", bouton: "Voir les forfaits" },
];

// Campagnes des espaces publicitaires (src/lib/regie.ts, src/components/EspacePub.tsx) : visuels officiels d'un annonceur, aux formats standard,
// prioritaires sur les créations maison entre leurs dates incluses (date de la publication : le site est republié plusieurs fois par jour).
// pages : types de page où la campagne passe ; rayons : rayons ciblés (fiches et pages de ces rayons) ; l'accueil n'a pas de rayon.
// marque : sur une fiche, le visuel passe seulement si la fiche est de cette marque, ou si elle n'a aucune offre rémunérée en stock
// (le visuel ne doit pas détourner le clic d'achat d'une autre marque vers une page d'inscription).
// visuels : par format, [numéro du visuel Awin ou Daisycon, image copiée dans public/bannieres/] en français et en néerlandais (langue absente : la campagne n'y passe pas) ; lien : {id} = numéro du visuel.
// mention : rappel court des conditions, sous les formats où le visuel ne les porte pas (le 300 × 600 les porte, il n'est pas utilisé faute de colonne latérale).
// Un format sans visuel (320 × 50 : on prend le 300 × 50) ou une page hors cible reçoit une création maison (promotions des partenaires, puis baisses).
export const CAMPAGNES = [
  // LG BE (Awin 129095) : campagne de Noël « LG Membres », visuels relevés chez Awin le 16 décembre 2026 (dimensions vérifiées).
  // Rayons : ceux où le site a réellement des fiches LG (relevé du 16/12/2026 : téléviseurs 80, écrans 37, réfrigérateurs 30, barres de son 13,
  // lave-linge 10, sèche-linge 6, lave-linge séchants 3), plus l'accueil.
  { id: "lg-noel", marchand: "LG", marque: "LG", du: "2026-12-16", au: "2026-12-25", pays: ["BE"],
    pages: ["accueil", "rayon", "selection", "fiche", "guide"],
    rayons: ["televiseurs", "ecrans", "refrigerateurs", "barres-de-son", "lave-linge", "seche-linge", "lave-linge-sechants"],
    lien: "https://www.awin1.com/cread.php?s={id}&v=129095&q=626856&r=3171293",
    alt: "LG Membres : fêtez Noël avec LG, jusqu’à −10 % en vous inscrivant", mention: "Offre valable jusqu’au 25 décembre 2026, conditions sur lg.com",
    visuels: {
      "970x90": { fr: [5033298, "/bannieres/lg-noel-970x90-fr.jpg"], nl: [5033276, "/bannieres/lg-noel-970x90-nl.jpg"] },
      "728x90": { fr: [5033297, "/bannieres/lg-noel-728x90-fr.jpg"], nl: [5033275, "/bannieres/lg-noel-728x90-nl.jpg"] },
      "336x280": { fr: [5033296, "/bannieres/lg-noel-336x280-fr.jpg"], nl: [5033274, "/bannieres/lg-noel-336x280-nl.jpg"] },
      "300x250": { fr: [5033293, "/bannieres/lg-noel-300x250-fr.jpg"], nl: [5033271, "/bannieres/lg-noel-300x250-nl.jpg"] },
      "300x50": { fr: [5033292, "/bannieres/lg-noel-300x50-fr.jpg"], nl: [5033270, "/bannieres/lg-noel-300x50-nl.jpg"] },
    } },
  // Figo BE (Awin 40178, accepté le 23 décembre 2026) : assurance santé des animaux. Visuels relevés chez Awin le 24 décembre 2026.
  { id: "figo-chat", marchand: "Figo", marque: "Figo", du: "2026-12-24", au: "2027-12-31", pays: ["BE"],
    pages: ["rayon", "selection", "fiche", "guide"], rayons: ["croquettes-chat", "patees-chat", "litieres-chat", "bacs-litiere", "arbres-chat", "fontaines-distributeurs"],
    lien: "https://www.awin1.com/cread.php?s={id}&v=40178&q=454144&r=3171293",
    alt: "Figo : assurance santé pour chat et chaton", mention: "Conditions et exclusions sur figopet.be",
    visuels: {
      "970x90": { fr: [4935242, "/bannieres/figo-chat-970x90-fr.jpg"], nl: [4935081, "/bannieres/figo-chat-970x90-nl.jpg"] },
      "728x90": { fr: [4935241, "/bannieres/figo-chat-728x90-fr.jpg"], nl: [4935080, "/bannieres/figo-chat-728x90-nl.jpg"] },
      "336x280": { fr: [4935237, "/bannieres/figo-chat-336x280-fr.jpg"], nl: [4935077, "/bannieres/figo-chat-336x280-nl.jpg"] },
      "300x250": { fr: [4935229, "/bannieres/figo-chat-300x250-fr.jpg"], nl: [4935070, "/bannieres/figo-chat-300x250-nl.jpg"] },
    } },
  { id: "figo-chien", marchand: "Figo", marque: "Figo", du: "2026-12-24", au: "2027-12-31", pays: ["BE"],
    pages: ["rayon", "selection", "fiche", "guide"], rayons: ["croquettes-chien", "couchages-animaux", "transport-animaux"],
    lien: "https://www.awin1.com/cread.php?s={id}&v=40178&q=454144&r=3171293",
    alt: "Figo : assurance santé pour chien et chiot", mention: "Conditions et exclusions sur figopet.be",
    visuels: {
      "970x90": { fr: [4935132, "/bannieres/figo-chien-970x90-fr.jpg"], nl: [4935057, "/bannieres/figo-chien-970x90-nl.jpg"] },
      "728x90": { fr: [4935131, "/bannieres/figo-chien-728x90-fr.jpg"], nl: [4935056, "/bannieres/figo-chien-728x90-nl.jpg"] },
      "336x280": { fr: [4935127, "/bannieres/figo-chien-336x280-fr.jpg"], nl: [4935053, "/bannieres/figo-chien-336x280-nl.jpg"] },
      "300x250": { fr: [4935108, "/bannieres/figo-chien-300x250-fr.jpg"], nl: [4935040, "/bannieres/figo-chien-300x250-nl.jpg"] },
    } },
  // Amazon Prime Video (Daisycon 20280, accepté le 24 décembre 2026) : visuels français de Daisycon, pas de version néerlandaise (rien sur wanneerkopen.com).
  // Après LG : LG garde ses rayons et l'accueil jusqu'à la fin de sa campagne. Essai de 30 jours et suite payante relevés sur primevideo.com (Belgique) le 24/12/2026.
  { id: "prime-video", marchand: "Prime Video", marque: "Prime Video", du: "2026-12-24", au: "2027-12-31", pays: ["BE"],
    pages: ["accueil", "rayon", "selection", "fiche", "guide"],
    rayons: ["televiseurs", "barres-de-son", "projecteurs", "lecteurs-multimedia", "tablettes"],
    lien: "https://glp8.net/c/?si=20280&li={id}&wi=458049&ws=",
    alt: "Prime Video : films et séries en streaming, essai gratuit de 30 jours", mention: "Essai gratuit pour les nouveaux clients, puis abonnement payant, résiliable à tout moment",
    visuels: {
      "728x90": { fr: [1865432, "/bannieres/prime-video-728x90-fr.gif"] },
      "300x250": { fr: [1865434, "/bannieres/prime-video-300x250-fr.gif"] },
    } },
];
