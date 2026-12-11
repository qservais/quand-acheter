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
    "sonnettes": "securite-connectee", "ampoules connectées": "maison-connectee", "thermostats": "maison-connectee",
    "perceuses": "perceuses-visseuses", "ponceuses": "scies-ponceuses", "scies à onglet": "scies-ponceuses", "scies sauteuses": "scies-ponceuses",
    "scies circulaires": "scies-ponceuses", "nettoyeurs à haute pression": "nettoyeurs-haute-pression", "tondeuses à gazon": "tondeuses-gazon",
    "robots-tondeuses": "tondeuses-gazon", "barbecues": "barbecues", "valises": "valises",
  },
};
// Chez Coolblue, « robots de cuisine » désigne les robots pâtissiers (Kenwood Chef, KitchenAid, Bosch MUM).
// Lots et doubles (« 2x Dell U2422H », « Lot de 2 », « iPhone 16 + coque ») : un prix de lot fausserait l'historique du modèle.
export const LOT_FLUX = /(^|\s)\d+ ?x\s|\blot de \d|\bpack de \d| \+ /i;
