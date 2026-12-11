// Nouveaux rayons « tendance » alimentés par bol seulement (format : voir config/bol.mjs).
// Accessoires et lots qui ne sont pas des produits scellés : classeurs, protège-cartes, cartes à l'unité, lots au hasard.
const CARTES = /acryl|vitrine|display ?case|protège|protege|sleeves?|hoesjes|toploader|classeur|portfolio|verzamelmap|\bmap\b|binder|album|dossier|deck ?box|tapis|playmat|speelmat|aléatoire|aleatoire|willekeurig|random|mystery|surprise|grab ?bag|à l'unité|losse kaart|\bsingle\b|graded|\bpsa\b|\bcgc\b|\bbgs\b|proxy|custom|\bfake\b|gold(en)? (card|kaart)|metal(en)? (card|kaart)|carte métal|\d+ ?stuks|\blot de\b|porte-cartes|kaarthouder|game ?mat|repair|cardfix|roller|mix ?pack|\bcgg\b|squish|peluche|knuffel|plush|figurine|occasion|tweedehands|seconde main/i;
export default {
  // bol : « Jeux de construction » (bol.com/be/fr/l/jeux-de-construction/20001/), 8 895 articles, surtout des sets LEGO, aussi Meccano et tuiles magnétiques.
  // On ne garde que les titres qui contiennent « LEGO » ; on écarte briques et éclairages « pour LEGO », vitrines, occasion.
  lego: { cats: ["20001"], max: 200, exclut: /^(?!.*\blego\b)|compatib|geschikt|pour (les )?(sets? )?lego|voor lego|verlichting|éclairage|eclairage|\bled\b|vitrine|acryl|présentoir|display ?case|occasion|tweedehands|seconde main|incomplet|zonder doos|\bmoc\b|en vrac|losse|porte-clés|sleutelhanger|opberg|boîte de rangement/i },
  // bol : « Cartes Pokémon » (bol.com/be/fr/l/cartes-pokemon/55042/), 534 articles : boosters, coffrets, ETB, displays, mais aussi classeurs, vitrines, lots au hasard.
  "cartes-pokemon": { cats: ["55042"], max: 200, exclut: CARTES },
  // Autres jeux de cartes à collectionner (TCG), sous-catégories de « Cartes à échanger » (20303), même filtre d'accessoires.
  // bol : bol.com/be/fr/l/magic-the-gathering/55045/
  "cartes-magic": { cats: ["55045"], max: 120, exclut: CARTES },
  // bol : bol.com/be/fr/l/disney-lorcana/72793/
  "cartes-lorcana": { cats: ["72793"], max: 120, exclut: CARTES },
  // bol : bol.com/be/fr/l/yu-gi-oh/55043/
  "cartes-yu-gi-oh": { cats: ["55043"], max: 120, exclut: CARTES },
  // bol : bol.com/be/fr/l/dragon-ball/55044/
  "cartes-dragon-ball": { cats: ["55044"], max: 120, exclut: CARTES },
  // One Piece et Star Wars: Unlimited n'ont pas de sous-catégorie bol : « Cartes à échanger » (bol.com/be/fr/l/cartes-a-echanger/20303/), titres qui nomment le jeu.
  "cartes-one-piece": { cats: ["20303"], max: 120, exclut: new RegExp(`^(?!.*\\bone ?piece\\b)|${CARTES.source}`, "i") },
  "cartes-star-wars": { cats: ["20303"], max: 120, exclut: new RegExp(`^(?!.*\\bstar wars\\b.*\\bunlimited\\b)|${CARTES.source}`, "i") },
  // bol : « Jeux de société » (bol.com/be/fr/l/jeux-de-societe/20300/), 4 359 articles, et « Jeux de fête » (bol.com/be/fr/l/jeux-de-fete/48372/), 947 articles (Hitster, 30 Seconds…).
  // max 300 (9 décembre 2026) : Lotana (Daisycon) vend ~4 200 jeux et ~1 100 puzzles, ses prix ne s'affichent que sur nos fiches.
  "jeux-de-societe": { cats: ["20300", "48372"], max: 300, exclut: /roue de la fortune|rad van fortuin|sleeves?|protège-cartes|hoesjes|insert|organi[sz]er|opberg|table de jeu|speeltafel|speelmat|pièces? de rechange|occasion|tweedehands|seconde main/i },
  // bol : « Puzzles 2D » (bol.com/be/fr/l/puzzles-2d/10564/), 46 711 articles : Jan van Haasteren, Ravensburger, Wasgij, Clementoni, mais aussi puzzles en bois sans marque et accessoires.
  puzzles: { cats: ["10564"], max: 300, exclut: /tapis (de|à) puzzle|puzzelmat|table à puzzle|puzzle ?table|puzzeltafel|plateau (à|de|pour) puzzle|planche à puzzle|puzzelbord|cadre (à|de|pour) puzzle|puzzle ?frame|puzzellijst|colle|lijm|glue|portapuzzle|puzzle mates|puzzle (& )?roll|trieur|sorteer|\bbois\b|houten|montessori|encastr|à boutons|knop|advent|calendrier de l'avent|occasion|tweedehands/i },
  // bol : « Sets de jeux » (bol.com/be/fr/l/sets-de-jeux/38525/), 3 491 articles : Playmobil, Schleich, Pat'Patrouille, Gabby, Bluey, tous de marque.
  "coffrets-de-jeu": { cats: ["38525"], max: 100, exclut: /occasion|tweedehands|seconde main|compatib|geschikt|pièces? (de rechange|détachées)|onderdelen/i },
  // figurines Funko : bol n'a qu'une petite catégorie « Figurines » (71400, 106 articles) ; le reste est noyé dans « Figurines et ensembles de jeux » (10608) avec des figurines sans marque. Écarté.
  // peluches : « Peluches & Doudous » (10535) mélange peluches lestées sans marque et doudous de bébé ; les licences (Squishmallows, Pokémon) y sont minoritaires. Écarté.
  // cartes à collectionner (One Piece, Lorcana, Magic) : « Cartes à échanger » (20303) contient aussi les cartes Pokémon, déjà prises ci-dessus. Écarté pour éviter les doublons.
  // puzzles pour tout-petits (« Puzzles », 36826) : puzzles en bois sans marque, souvent sous 15 €. Écarté.
};
