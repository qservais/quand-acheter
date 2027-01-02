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
// Marchands rangés par leur catégorie, le nom devant confirmer le rayon : [rayon, ce que le nom doit dire]. Le filtre d'accessoires du même rayon chez bol
// (config/bol-rayons/, « exclut ») s'applique aussi, sauf aux consoles. fermes : rayons où seule la catégorie fait entrer un produit (une manette porte aussi
// le nom de la console). parCategorie : une catégorie absente de la liste n'entre jamais, même si le nom ressemble à un rayon.
const JEUX = "Categorie > Jeux de société et puzzles >", TV = "MS>TV/Audio/Video>TV>", GROS = "HS>Appliance>";
const SOCIETE = ["jeux-de-societe", /^(?!.*(?:\bpuzzle\b|jetons de poker|plooi|reisspel|\bvoor\b|\bspel\b))/i];
const LG_TV = ["televiseurs", /\btv\b|oled|qned/i], LG_ECRAN = ["ecrans", /moniteur|monitor|écran/i], LG_FROID = ["refrigerateurs", /^(?!.*\bcongélateur (?:blanc|noir|argent|\d)).*réfrigérateur/i];
// « Code in Box » : boîte sans jeu, un code à télécharger. PS4, Xbox et PC n'ont pas de rayon.
const JEU = /^(?!.*code in (?:(?:a|the) )?box)(?!.*\b(?:ps4|xbox)\b).*\b(?:ps5|playstation 5|switch)\b/i;
const ENCEINTE = /^(?=.{24})(?!.*(?:casque|écouteur|radio-?réveil|réveil|support|housse|karaoke|karaoké)).*(?:haut-parleur|enceinte|speaker)/i, CASQUE = /^(?=.{24})(?!.*(?:casque-micro|gaming|gamer|étui|housse|support|câble|antibruit|adaptateur)).*(?:casque|écouteurs?|headphone)/i;
const CASQUE_JEU = /^(?!.*(?:support|housse|câble|\bvr\b)).*(?:casque|headset)/i, CLAVIER = /^(?!.*(?:tapis|support|housse|adaptateur)).*(?:clavier|souris)/i;
// Jouets de DreamLand : ses catégories mêlent figurines, peluches, véhicules et objets dérivés (masques, lampes, batteries). Le nom tranche, puis la catégorie.
const PAS_JOUET = "power ?bank|power pack|chargeur|coque|housse|carnet|masque|masker|\\bmask\\b|advent calendar|roleplay|déguisement|costume|gourde|lampe|veilleuse|réveil|sac à|porte-clés|coussin|t-shirt|casquette|calendrier|poster|mug|livre";
const jouet = (k) => [["peluches", new RegExp(`^(?!.*(?:${PAS_JOUET})).*(?:peluche|doudou|squishmallow)`, "i")], ["figurines", new RegExp(`^(?!.*(?:${PAS_JOUET})).*(?:funko|minix|\\bfigurine)`, "i")], ["vehicules-jouets", new RegExp(`^(?!.*(?:${PAS_JOUET}|barbie|poupée)).*(?:véhicule miniature|hot ?wheels|monster jam)`, "i")], [k, new RegExp(`^(?!.*(?:${PAS_JOUET}|\\blego\\b|puzzle))`, "i")]];
const jouets = (k, prefixe, l) => Object.fromEntries(l.map((c) => [`Categorie > ${prefixe} > ${c}`, jouet(k)]));
export const RAYONS_SURS = {
  dreamland: { fermes: new Set(["consoles"]), cats: {
    // « Consoles » contient aussi Tamagotchi, Evercade et petits jeux d'arcade.
    "Categorie > Jeux et multimédia > Consoles de jeux et accessoires > Consoles": ["consoles", /\b(?:ps5|playstation|switch|xbox)\b(?!.*disc drive)/i],
    "Categorie > Jeux et multimédia > Jeux vidéo": ["jeux-video", JEU],
    // Playmobil, Mega et Domino Express partagent cette catégorie. Un set LEGO a son numéro dans le nom ; GWP, « value pack » et OUD : cadeaux, lots et fins de série.
    "Categorie > Jeux de construction > Kits de construction": [["coffrets-de-jeu", /playmob(?:i)?l/i], ["lego", /^(?!.*(?:\bgwp\b|value ?pack|\d{5}oud|\d{4,5} ?\+ ?\d{4,5})).*\blego\b/i]],
    "Categorie > Figurines et ensembles de jeux > Sets de jeu": ["coffrets-de-jeu", /./],
    ...jouets("figurines", "Figurines et ensembles de jeux", ["Personnages et titres connus", "Figurines d'action et super-héros", "Animaux et dinosaures > Animaux", "Animaux et dinosaures > Dinosaures", "Thèmes et personnages > Jouets robots", "Thèmes et personnages > Jouets militaires", "Thèmes et personnages > Jouets pirates"]),
    ...jouets("figurines", "Poupées, figurines et peluches", ["Figurines et personnages"]), ...jouets("figurines", "Jouets pour tout-petits", ["Figurines et personnages"]),
    ...jouets("poupees", "Poupées, figurines et peluches > Poupées", ["Poupées de jeu", "Poupées adolescentes", "Poupées interactives", "Vêtements pour poupées", "Accessoires pour poupées", "Meubles pour poupées", "Poussettes pour poupées", "Têtes à coiffer"]),
    ...jouets("peluches", "Poupées, figurines et peluches > Peluches", ["Peluches célèbres", "Autres peluches", "Peluches interactives", "Peluches pour bébés", "Peluches animales", "Ours en peluche"]),
    ...jouets("vehicules-jouets", "Véhicules et circuits de course", ["Véhicules jouets > Véhicules jouets variés", "Véhicules jouets > Voitures miniatures", "Véhicules jouets > Motos miniatures", "Véhicules jouets > Camions miniatures", "Voitures télécommandés et accessoires > Voitures RC", "Voitures télécommandés et accessoires > Véhicules RC", "Voitures télécommandés et accessoires > Hélicoptères RC", "Voitures télécommandés et accessoires > Avions RC", "Voitures télécommandés et accessoires > Bateaux RC", "Voitures télécommandés et accessoires > Jouets à câble", "Circuits de course", "Garages", "Trains et circuits de train"]),
    ...jouets("vehicules-jouets", "Jouets pour tout-petits", ["Voitures jouets pour tout-petits"]), ...jouets("vehicules-jouets", "Jeux d'extérieur > Tout ce qui roule", ["Véhicules électriques"]),
    ...jouets("jouets-eveil", "Jouets pour tout-petits", ["Jouets interactifs", "Jouets en bois", "Jeux d'éveil", "Jouets de bain", "Jeux éducatifs", "Construction et empilage", "Chevaux à bascule, bâton et sièges"]),
    "Categorie > Articles de Noël > Articles de Noël divers": ["coffrets-de-jeu", /playmob/i],
    "Categorie > Jeux d'extérieur > Piscines et jacuzzis > Piscines": ["piscines", /piscine/i],
    "Categorie > Jeux d'extérieur > Tout ce qui roule > Trottinettes": ["trottinettes", /électrique|electric|e-motion/i],
    "Categorie > Musique > Casques et accessoires": [["enceintes", ENCEINTE], ["ecouteurs-casques", CASQUE]], "Categorie > Musique > Radios, haut-parleurs et lecteurs de musique": [["enceintes", ENCEINTE], ["ecouteurs-casques", CASQUE]],
    "Categorie > Jeux et multimédia > Ordinateurs et tablettes > Accessoires pour ordinateurs": [["casques-gaming", CASQUE_JEU], ["claviers-souris", CLAVIER]],
    "Categorie > Jeux et multimédia > Consoles de jeux et accessoires > Accessoires gaming": [["casques-gaming", CASQUE_JEU], ["claviers-souris", CLAVIER]],
    "Categorie > Jeux et multimédia > Ordinateurs et tablettes > Tablettes": ["tablettes", /tablette(?!.*(?:dessin|teken|schrijf))/i],
    "Categorie > Jeux et multimédia > Appareils photo et accesoires": ["appareils-instantanes", /^(?!.*(?:film|opbergtas|sac|étui|housse|album|papier|recharge)).*(?:instax|polaroid)/i],
    [`${JEUX} Puzzles > Puzzles pour enfants`]: ["puzzles", /^(?!.*(?:\bpuzzel\b|\d+ ?x ?\d+)).*\b(?:[1-9]\d{2}|1000) ?(?:p(?:cs?|ièces?)\b)/i],
    [`${JEUX} Jeux de société > Jeux de plateau`]: SOCIETE, [`${JEUX} Jeux de société > Jeux de cartes`]: SOCIETE, [`${JEUX} Jeux de société > Jeux de voyage`]: SOCIETE, [`${JEUX} Jeux de société`]: SOCIETE,
    [`${JEUX} Puzzles > Puzzles pour adultes`]: ["puzzles", /^(?!.*(?:\bpuzzel\b|\b\d+ ?st\b))/i], [`${JEUX} Puzzles > Puzzles 3D`]: ["puzzles", /puzzle/i],
  } },
  lg: { parCategorie: true, fermes: new Set(), cats: {
    ...Object.fromEntries(["OLED", "OLED evo", "QNED", "QNED evo", "QNED evo Mini LED", "NANO 4K", "UHD", "Mini RGB evo", "Micro RGB evo", "Ultra Big TV", "LCD TV", "Gallery TV with frame"].map((c) => [TV + c, LG_TV])),
    ...Object.fromEntries(["UltraGear Gaming", "OLED Monitor", "Smart Monitor", "UltraFine UHD 4K & 5K", "UltraWide", "Full HD & QHD", "LCD Monitor"].map((c) => [`MS>IT>Monitor>${c}`, LG_ECRAN])),
    "MS>TV/Audio/Video>Soundbar>Soundbar": ["barres-de-son", /barre de son|soundbar/i],
    [`${GROS}Washer & Dryer>Front Loading Washing Machine`]: ["lave-linge", /lave-linge|machine à laver/i], [`${GROS}Washer & Dryer>Dryer`]: ["seche-linge", /sèche-linge/i],
    [`${GROS}Refrigerator>Bottom Freezer`]: LG_FROID, [`${GROS}Refrigerator>Side-by-Side`]: LG_FROID, [`${GROS}Refrigerator>One Door`]: LG_FROID,
  } },
  acer: { parCategorie: true, fermes: new Set(), cats: { Monitors: ["ecrans", /moniteur|monitor|écran/i], Desktops: ["pc-bureau", /^(?!.*\b(?:clavier|souris)\b)/i],
    // Catégories de promotion, tous produits mêlés : le nom désigne le rayon. « Bundle » reste fermé (prix d'un lot).
    ...Object.fromEntries(["Gaming", "Business", "Peripherals", "10% OFF PROMO", "Flash Sale", "Eröffnungsangebote", "Laptops", "Notebooks"].map((c) => [c, [["projecteurs", /projecteur|projector/i], ["tablettes", /\btablette\b/i], ["ordinateurs-portables", /ordinateur portable|\blaptop\b|pc portable|chromebook/i], ["ecrans", /\bécran (?:gamer|portable|pc)\b|\bmonitor\b/i]]])) } },
};
// Nom du flux → nom de la fiche, ou null quand il ne convient pas (autre langue, lot, sans modèle).
// LG : « 65 pouces (164 cm) | LG OLED evo AI C6 | 4K Smart TV | 2026 - OLED65C68LA | LG BE_FR » → « LG OLED65C68LA, 65 pouces (164 cm), OLED evo AI C6, 4K Smart TV, 2026 ».
// Un lot porte deux modèles (« OLED55C68LA.DSC9S », « & Barre de son »). Son flux français contient des noms néerlandais et anglais.
const ETRANGER = /\b(?:koelkast|wasmachine|wasmachines|droger|kanaals?|voor|zwart|wit|zilver|antraciet|standaard|inch|magnetron|combinatie)\b|was-droog/i;
const couper = (t, n) => { let r = ""; for (const s of t.split(/,\s+/)) { const x = r ? `${r}, ${s}` : s; if (r && x.length > n) break; r = x; } return r; };
const NEERLANDAIS = /\b(?:met|voor|het|een|zonder|en licht|licht|reisbed|zittend|schatkist|hondje|knuffel\w*|pluche|speelgoed\w*|eendje|hengst|dieren|zwart|bruin|blauw|rood|groen|roze|witte|groene|oranje|jurk|rokje|kamer|transformatie|houten|babyspeelgoed|speelset|slapen|voertuig|konijn|paars|eerste|boerderij|zeemeermin|vliegtuig|kleuren|figuur|geluid|magische|huis|(?:paarden|poppen|activiteiten|voetbal|regenboog)\w*)\b/i;
export const NOM_FICHE = {
  // « 21028 LEGO Architecture New York » → « LEGO Architecture New York 21028 », comme les autres fiches LEGO.
  // Son flux français garde des noms néerlandais (« Paardenset met stiften »).
  // Ses jouets répètent leur code et leur modèle (« … 20cm - JMG98 - Blub - JMG98 - Blub ») ; « ASS », « Asstd » : assortiment.
  dreamland: (nom0, nl) => {
    const nom = nom0.replace(/ - ([A-Z]{0,6}\d{4,6}[A-Z]?) - ([^-]+) - \1 - .*$/, " - $2").replace(/^(.{4,}?) - \1$/, "$1").replace(/( - .+?)\1$/, "$1").replace(/ - [A-Z]{2,6}\d{2,6}(?:-\d+[A-Z]*)?(?= - |$)/g, "").replace(/ - [^-]*\bfiguur\b.*$/i, "")
      .replace(/\b(?:PROMO|ASS|[Aa]sstd)\b\s*/g, "").replace(/\s+/g, " ").replace(/[\s-]+$/, "").trim();
    return nom.length < 4 || (!nl && NEERLANDAIS.test(nom)) ? null : nom.replace(/^(\d{4,5}) ((?:LEGO|Playmobil)\b.*?)(?: \1)?$/i, "$2 $1");
  },
  lg: (nom, nl) => {
    const t = nom.replace(/[\u200b™®]/g, "").replace(/\s*\|\s*(?:LG(?: BE(?:_FR|_NL)?)?)?\s*$/i, "").trim(), m = t.match(/^(.*?)\s*[-–]\s*([A-Z0-9]+(?:-[A-Z0-9]+)?)$/);
    if (!m || !/\d/.test(m[2]) || m[2].length < 5 || / & | \+ /.test(m[1]) || (!nl && ETRANGER.test(m[1]))) return null;
    const l = m[1].split(/\s*\|\s*/).map((x) => x.replace(/^LG(?: BE| NL)?\b\s*/i, "").replace(/\bLG\s+/g, "").replace(/\s+/g, " ").trim()).filter(Boolean);
    return couper([`LG ${m[2]}`, ...l].join(", "), 90);
  },
  acer: (nom) => { const t = nom.replace(/[™®]/g, "").replace(/\s+/g, " ").trim(); return /^(?:Acer|Predator|Packard ?Bell)\b/i.test(t) && !/ \+ |\bpack\b/i.test(t) ? couper(t, 110) : null; },
};
