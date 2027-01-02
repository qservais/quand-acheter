// Catégories des flux marchands -> rayons du site, quand le nom du produit ne suffit pas à le classer.
// Coolblue nomme ses produits par marque et référence (« AEG OSK5O10ES » pour un frigo) : sa propre catégorie
// (7e colonne de catalogue.json, écrite par scripts/awin-flux.mjs) range alors la fiche. Les accessoires
// (coques, câbles, housses, protège-écrans…) n'y figurent pas : ils restent hors du site.
export const CATEGORIES_FLUX = {
  coolblue: {
    "ordinateurs portables": "ordinateurs-portables", "téléphones portables": "smartphones", "télévisions": "televiseurs",
    "tablettes": "tablettes", "écrans PC": "ecrans", "écrans grand format": "ecrans", "montres connectées": "montres-connectees",
    "casques audios": "ecouteurs-casques", "écouteurs": "ecouteurs-casques", "casques gamer": "casques-gaming", "LEGO": "lego",
    "frigos": "refrigerateurs", "congélateurs": "congelateurs", "machines à laver": "lave-linge", "sèche-linge": "seche-linge",
    "lave-linge séchants": "lave-linge-sechants", "lave-vaisselle": "lave-vaisselle", "fours": "fours", "micro-ondes": "micro-ondes",
    "plaques de cuisson": "taques", "hottes aspirantes": "hottes", "cuisinières": "cuisinieres",
    "enceintes Bluetooth": "enceintes", "enceintes wifi": "enceintes", "barres de son": "barres-de-son", "tourne-disques": "platines-vinyles",
    "radios": "radios", "imprimantes": "imprimantes", "cartouches": "cartouches-encre", "bouteilles d'encre": "cartouches-encre", "toners": "cartouches-encre",
    "souris": "claviers-souris", "claviers": "claviers-souris", "sets clavier et souris": "claviers-souris", "PC de bureau": "pc-bureau",
    "NAS": "stockage", "disques durs externes HDD": "stockage", "SSD externes": "stockage", "solid State Drives (SSD)": "stockage",
    "cartes mémoire": "cartes-memoire", "routeurs": "routeurs", "points d'accès": "routeurs", "batteries externes": "powerbanks",
    "appareils photos hybrides": "appareils-photo", "appareils photos compacts": "appareils-photo", "appareils photos reflex": "appareils-photo",
    "objectifs": "objectifs", "appareils photos instantanés": "appareils-instantanes", "vidéoprojecteurs": "projecteurs", "drones": "drones",
    "consoles": "consoles", "jeux": "jeux-video", "liseuses": "liseuses", "GPS voiture": "gps", "GPS vélo": "gps", "téléphones fixes": "telephones-fixes",
    "aspirateurs-robots": "aspirateurs-robots", "aspirateurs à main": "aspirateurs-main", "nettoyeurs de sols": "nettoyeurs-sol",
    "nettoyeurs vapeur": "nettoyeurs-vapeur", "sacs d'aspirateur": "sacs-aspirateur",
    "machines à expresso entièrement automatiques": "machines-a-cafe", "machines à capsules et à dosettes": "machines-a-cafe",
    "machines expresso semi-automatiques": "machines-a-cafe", "cafetières à filtre": "cafetieres", "bouilloires électriques": "bouilloires",
    "grille-pains": "grille-pain", "grils de contact": "grills", "friteuses": "friteuses-air", "robots de cuisine": "robots-patissiers",
    "blenders": "blenders", "mixeurs plongeants": "mixeurs", "presse-agrumes": "presse-agrumes", "sorbetières": "sorbetieres",
    "machines à pain": "machines-a-pain", "trancheuses": "trancheuses", "poêles": "poeles-casseroles",
    "brosses à dents électriques": "brosses-a-dents", "rasoirs": "rasoirs", "sèche-cheveux": "seche-cheveux",
    "épilateurs à lumière pulsée": "epilateurs", "épilateurs électriques": "epilateurs", "pèse-personnes": "pese-personnes",
    "tensiomètres": "tensiometres", "masques LED": "masques-led",
    "déshumidificateurs": "deshumidificateurs", "humidificateurs": "humidificateurs", "purificateurs d'air": "purificateurs-air",
    "chauffages électriques": "chauffages", "babyphones": "babyphones", "caméras IP": "cameras-surveillance",
    "sonnettes": "cameras-surveillance", "ampoules connectées": "maison-connectee", "thermostats": "maison-connectee",
    "perceuses": "perceuses-visseuses", "ponceuses": "scies-ponceuses", "scies à onglet": "scies-ponceuses", "scies sauteuses": "scies-ponceuses",
    "scies circulaires": "scies-ponceuses", "nettoyeurs à haute pression": "nettoyeurs-haute-pression", "tondeuses à gazon": "tondeuses-gazon",
    "robots-tondeuses": "tondeuses-gazon", "barbecues": "barbecues", "valises": "valises",
    // Ajouts du 1/01/2027 (audit V3) : catégories de produits vendus dans un rayon du site, jusque-là perdues.
    "aspirateurs": "aspirateurs-traineaux", "aspirateurs-balais": "aspirateurs-balais", "aspirateurs de chantier": "aspirateurs-eau", "nettoyeurs de vitres": "lave-vitres",
    "action-cams": "appareils-photo", "caméras 360 degrés": "appareils-photo", "dashcams": "gps",
    "enceintes hifi": "enceintes", "enceintes de studio": "enceintes", "enceintes PC": "enceintes", "enceintes portables": "enceintes", "subwoofers": "enceintes",
    "récepteurs": "chaines-hifi", "amplificateurs": "chaines-hifi",
    "casques de bureau": "ecouteurs-casques", "bouchons d'oreille pour dormir": "ecouteurs-casques",
    "microphones de studio": "microphones", "microphones pour caméras": "microphones", "microphones de conférence": "microphones",
    "disques durs internes HDD": "stockage", "clés USB": "cartes-memoire", "répéteurs wifi": "routeurs", "extensions pour routeurs": "routeurs", "chaines stéréos": "chaines-hifi", "adaptateurs CPL": "routeurs", "imprimantes 3D": "imprimantes", "imprimantes portables": "imprimantes-photo",
    "tablettes graphiques": "claviers-souris",
    "fers à repasser": "centrales-vapeur", "centrales vapeur": "centrales-vapeur", "défroisseurs vapeur": "centrales-vapeur",
    "robots ménagers": "robots-cuisine", "multicuiseurs": "cuiseurs", "mijoteuses": "cuiseurs", "cuiseurs de riz": "cuiseurs", "hachoirs": "mixeurs", "hachoirs à viande": "mixeurs", "gaufriers": "crepieres-gaufriers",
    "cafetières italiennes": "cafetieres", "appareils à gourmet": "grills", "extracteurs de jus": "presse-agrumes", "balances de cuisine": "balances-cuisine", "armoires de mise en température": "caves-a-vin",
    "tondeuses à cheveux": "rasoirs", "tondeuses à barbe": "rasoirs", "tondeuses à nez": "rasoirs", "tondeuses pour le corps": "rasoirs", "multigrooms": "rasoirs", "rasoirs féminins": "rasoirs",
    "brosses à boucler": "seche-cheveux", "fers à lisser": "seche-cheveux", "fers à boucler": "seche-cheveux",
    "appareils de massage portables": "massage", "appareils de massage pour les jambes": "massage", "thermomètres médicaux": "tensiometres",
    "ventilateurs": "climatiseurs", "climatiseurs mobiles": "climatiseurs", "chauffages de terrasse": "chauffages",
    "distributeurs automatiques de nourriture": "fontaines-distributeurs", "fontaines à eau": "fontaines-distributeurs", "litières automatiques pour chats": "bacs-litiere",
    "visseuses": "perceuses-visseuses", "meuleuses d'angle": "scies-ponceuses", "scies sabres": "scies-ponceuses", "taille-haies": "outils-jardin", "coupe-bordures": "outils-jardin", "souffleurs de feuilles": "outils-jardin",
    "détecteurs de fumée": "maison-connectee", "stations météo": "maison-connectee", "accessoires pour lampes connectées": "maison-connectee", "interrupteurs pour ampoules connectées": "maison-connectee",
    "systèmes d'alarme": "securite-connectee", "capteurs à contact magnétique": "securite-connectee", "détecteurs de mouvement": "securite-connectee", "réveils": "radios",
  },
};
// Chez Coolblue, « robots de cuisine » désigne les robots pâtissiers (Kenwood Chef, KitchenAid, Bosch MUM).
// Lots et doubles (« 2x Dell U2422H », « Lot de 2 », « iPhone 16 + coque ») : un prix de lot fausserait l'historique du modèle.
export const LOT_FLUX = /(^|\s)\d+ ?x\s|\blot de \d|\bpack de \d| \+ /i;
// Catégories du marchand à cheval sur deux rayons du site : le nom tranche, le rayon ci-dessus sert par défaut.
export const MIXTES_FLUX = { coolblue: new Set(["aspirateurs", "multicuiseurs", "bouchons d'oreille pour dormir"]) };
// Marchands rangés par le nom du produit, sauf ces catégories, sûres. fermes : rayons où seule la catégorie fait entrer un produit (une manette porte aussi
// le nom de la console). marque : ce que le nom doit dire, la catégorie « Consoles » de DreamLand contenant aussi Tamagotchi, Evercade et petits jeux d'arcade.
export const RAYONS_SURS = { dreamland: { cats: { "Categorie > Jeux et multimédia > Consoles de jeux et accessoires > Consoles": ["consoles", /\b(?:ps5|playstation|switch|xbox)\b(?!.*disc drive)/i] }, fermes: new Set(["consoles"]) } };
