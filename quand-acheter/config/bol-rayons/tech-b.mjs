// Rayons « TV, son, jeux, photo, maison connectée, mobilité » alimentés par bol (format : voir config/bol.mjs).
// Le collecteur n'écarte plus les accessoires de lui-même : chaque « exclut » écarte ceux de son rayon.
// Les noms d'accessoires sont surtout ancrés en tête de titre (^…) : « Housse pour… », « Support … », pour ne pas toucher
// les produits qui les citent (« AirPods - étui de charge », « avec télécommande »).
export default {
  // bol : « Télévisions » (bol.com/be/fr/l/televisions/7291/)
  televiseurs: { cats: ["7291"], max: 300,
    exclut: /^(support|meuble|télécommande|câble|housse|antenne|pied)|\b(support mural pour|support tv pour|meuble tv|protection d'écran)\b|protège-écran/i },

  // bol : « Écouteurs » (bol.com/be/fr/l/ecouteurs/8440/) et « Casques » (bol.com/be/fr/l/casques/33078/).
  // « Casques » mêle des casques gaming : ils vont au rayon casques-gaming.
  "ecouteurs-casques": { cats: ["8440", "33078"], max: 200,
    exclut: /^(étui|housse|coque|câble|chargeur|adaptateur|support|stand|embouts?|coussinets?|oreillettes|protection)|\b(gaming|gamer|de jeu|GXT|quantum|arctis|pulse explore|playstation|PS5|xbox|coussinets de rechange|embouts de rechange|pour airpods|pour galaxy buds)\b/i },

  // bol : « Barres de son » (bol.com/be/fr/l/barres-de-son/10730/)
  "barres-de-son": { cats: ["10730"], max: 200,
    exclut: /^(support|fixation|câble|télécommande|housse)|\b(support mural pour|câble optique|télécommande de remplacement)\b/i },

  // bol : « Enceintes » (bol.com/be/fr/l/enceintes/34856/). Mêle quelques Nest Hub et chaînes compactes.
  enceintes: { cats: ["34856"], max: 200,
    exclut: /^(housse|étui|coque|support|câble|chargeur|sacoche|sac|batterie|pied)|\b(nest hub|echo show|micro-chaîne|chaîne stéréo|chaîne hi-fi|barre de son|housse pour|support mural pour)\b/i },

  // bol : « Vidéoprojecteurs » (bol.com/be/fr/l/videoprojecteurs/18115/). Beaucoup de mini-projecteurs sans marque ; le minPrice (150 €) en écarte une partie.
  projecteurs: { cats: ["18115"], max: 200,
    exclut: /^(écran|toile|support|lampe|câble|télécommande|sacoche|housse|étui)|\b(lampe de rechange|support plafond|support de plafond)\b/i },

  // bol : « Lecteurs multimédia » (bol.com/be/fr/l/lecteurs-multimedia/7114/) et « Lecteurs Blu-ray » (bol.com/be/fr/l/lecteurs-blu-ray/4666/).
  // La première mêle des panneaux d'affichage LED ; la seconde des graveurs externes pour PC et des boîtiers de rangement.
  "lecteurs-multimedia": { cats: ["7114", "4666"], max: 100,
    exclut: /^(télécommande|câble|support|housse|étui|coque)|^(affichage|écran led)|affiche p\d|graveur|externe|portable|slot-in|SBW-|boîtiers? blu/i },

  // bol : « Micro-chaînes » (bol.com/be/fr/l/micro-chaines/10716/)
  "chaines-hifi": { cats: ["10716"], max: 200,
    exclut: /^(télécommande|câble|antenne|support|housse)/i },

  // bol : « Tourne-disques » (bol.com/be/fr/l/tourne-disques/21265/). Les aiguilles et accessoires ont leur propre catégorie.
  "platines-vinyles": { cats: ["21265"], max: 100,
    exclut: /^(aiguille|diamant|cellule|courroie|feutrine|tapis|couvercle|housse|brosse|nettoyant|câble|support|cache)|\b(aiguille de rechange|courroie de rechange|stylet de rechange)\b/i },

  // bol : « Radios » (bol.com/be/fr/l/radios/4107/) : radios DAB/FM, radios-réveils, radios-CD, radios d'urgence.
  radios: { cats: ["4107"], max: 100,
    exclut: /^(antenne|adaptateur|câble|housse|étui|support|alimentation|chargeur|télécommande)/i },

  // bol : « Microphones » (bol.com/be/fr/l/microphones/7119/) : USB, studio, sans fil, karaoké.
  microphones: { cats: ["7119"], max: 200,
    exclut: /^(bonnette|pied|support|bras|perche|filtre|câble|adaptateur|housse|étui|pince|mousse|anti-pop|araignée|lampe)|\b(pied de micro|support de micro|bonnettes? de rechange|shock ?mount)\b/i },

  // bol : « Consoles PS5 » (bol.com/be/fr/l/consoles-ps5/74743/), « Consoles Nintendo Switch 2 » (bol.com/be/fr/l/consoles-nintendo-switch-2/74793/),
  // « Consoles Nintendo Switch » (bol.com/be/fr/l/consoles-nintendo-switch/74818/), et les consoles Xbox Series X et S (74907, 74908).
  // Consoles seules ou en pack, pas les jeux ni les manettes. Cinq catégories : la limite de trois n'est qu'une habitude, l'API ne l'impose pas.
  consoles: { cats: ["74743", "74793", "74818", "74907", "74908"], max: 240,
    exclut: /^(manette|housse|étui|coque|protection|station|support|câble|skin|sacoche|chargeur|carte|jeu)|\b(housse|protège-écran|verre trempé|skin|sticker|carte cadeau|station de charge|compatible avec)\b/i },

  // bol : « Casques de jeu » (bol.com/be/fr/l/casques-de-jeu/18210/)
  "casques-gaming": { cats: ["18210"], max: 200,
    exclut: /^(support|stand|coussinets?|housse|étui|câble|adaptateur|new bee)|\b(headset stand|headset houder|houder|coussinets de rechange|oreillettes de rechange|support pour casque)\b/i },

  // bol : « Appareils photo hybrides » (bol.com/be/fr/l/appareils-photo-hybrides/8382/), « Appareils photo reflex » (bol.com/be/fr/l/appareils-photo-reflex/4074/),
  // « Appareils photo compacts » (bol.com/be/fr/l/appareils-photo-compacts/4071/). Pas la catégorie parente « Appareils photo » (4070), qui mêle instantanés, jetables et porte-clés.
  "appareils-photo": { cats: ["8382", "4074", "4071"], max: 120,
    exclut: /^(batterie|chargeur|sac|sacoche|housse|étui|coque|trépied|courroie|carte|objectif|bouchon|protection|grip|câble|flash|bouchon)|\b(protège-écran|verre trempé|enfants?|kidizoom|jouet|jetable)\b/i },

  // bol : « Objectifs » (bol.com/be/fr/l/objectifs-de-camera/21080/). Mêle pare-soleil, lentilles de smartphone et étuis Instax.
  objectifs: { cats: ["21080"], max: 100,
    exclut: /^(pare-soleil|étui|housse|bouchon|filtre|adaptateur|bague|caméra arrière|protection|capuchon)|pare-soleil|caméra arrière|\b(instax|bouchon d'objectif|filtre uv|filtre nd|adaptateur de monture|monture T|pour (smartphone|téléphone|iphone|samsung))\b/i },

  // bol : « Appareils photo instantanés » (bol.com/be/fr/l/cameras-instantanees/20974/). Les films ont leur propre catégorie ; on écarte les appareils pour enfants.
  "appareils-instantanes": { cats: ["20974"], max: 200,
    exclut: /^(film|papier|recharge|étui|housse|sacoche|sac|album|cadre|courroie|coque|protection)|\b(kidizoom|enfants?|kids|papier photo seul)\b/i },

  // bol : « Imprimantes photo et de poche » (bol.com/be/fr/l/imprimantes-photo-et-de-poche/77382/). Mêle des imprimantes jet d'encre tout-en-un et des imprimantes thermiques à étiquettes.
  "imprimantes-photo": { cats: ["77382"], max: 200,
    exclut: /^(papier|cartouche|encre|recharge|film|housse|étui|sacoche|coque)|\b(tout-en-un|ecotank|smart tank|envy|deskjet|officejet|pixma|thermique|autocollants?|étiquettes?|cricut|stickerpix)\b/i },

  // bol : « Drones » (bol.com/be/fr/l/drones/20021/). Contient des drones jouets pour enfants.
  drones: { cats: ["20021"], max: 200,
    exclut: /^(batterie|hélice|helice|chargeur|sac|sacoche|housse|étui|coque|protection|filtre|support|câble|télécommande|pièce|train)|\b(enfants?|jouet|hélices de rechange|batterie pour|protège-hélices|protection d'hélice)\b/i },

  // bol : « Caméras de sécurité » (bol.com/be/fr/l/cameras-de-securite/13421/) et « Sonnettes intelligentes » (bol.com/be/fr/l/sonnettes-intelligentes/44800/)
  "cameras-surveillance": { cats: ["13421", "44800"], max: 100,
    exclut: /^(support|boîtier|housse|coque|protection|panneau|câble|adaptateur|carte|batterie|chargeur|faux|fausse|autocollant|plaque|carillon)|\b(factice|fausse caméra|caméra leurre|dummy|support mural pour|panneau solaire pour)\b/i },

  // bol : « Systèmes d'alarme intelligents » (bol.com/be/fr/l/systemes-d-alarme-intelligents/44588/) et « Systèmes d'alarme » (bol.com/be/fr/l/systemes-d-alarme/13418/)
  "securite-connectee": { cats: ["44588", "13418"], max: 100,
    exclut: /^(autocollant|sticker|plaque|panneau|pile|batterie|support|faux|fausse)|\b(autocollants?|stickers?|factice|panneau d'avertissement|alarme de vélo|alarme vélo|alarme de valise)\b/i },

  // bol : « Prises intelligentes » (bol.com/be/fr/l/prises-intelligentes/29057/) et « Éclairage intelligent » (bol.com/be/fr/l/eclairage-intelligent/30752/).
  // « Enceintes intelligentes » (34973) écartée : doublon avec le rayon enceintes ; « Thermostats intelligents » (27985) écartée pour rester à 2 pages.
  "maison-connectee": { cats: ["29057", "30752"], max: 100,
    exclut: /^(câble|adaptateur|support|fixation|housse|plaque|cache|pile|clip|connecteur|rallonge)/i },

  // bol : « Trottinettes électriques » (bol.com/be/fr/l/trottinettes-electriques/49880/). Mêle des modèles pour enfants.
  trottinettes: { cats: ["49880"], max: 200,
    exclut: /^(pneu|chambre|garde-boue|béquille|chargeur|batterie|antivol|sac|sacoche|support|housse|casque|rétroviseur|klaxon|sonnette|feu|éclairage|poignée|frein|pièce|moteur|contrôleur|écran|câble|plaquette|tube|amortisseur)|\b(enfants?|kids|junior|pour trottinette)\b/i },

  // bol : « GPS voitures » (bol.com/be/fr/l/gps-voitures/21090/). Mêle des écrans CarPlay / Android Auto, écartés.
  gps: { cats: ["21090"], max: 200,
    exclut: /^(support|housse|étui|câble|chargeur|protection|ventouse|pare-soleil)|\b(carplay|android auto|autoradio|traceur|tracker|localisateur|dashcam|caméra de recul|support de navigation|protège-écran)\b/i },
};
