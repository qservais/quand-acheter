// Produits proposés à gta6secretmap.com (site d'un ami, carte de GTA 6), servis par /api/gta6.json (src/app/api/gta6.json/route.ts).
// Choisis à la main : id = fiche du site ; nom et texte (fr, en) écrits par nous, jamais repris d'un marchand. Une fiche disparue ou épuisée sort seule de la réponse.
//
// Pourquoi les liens mènent à nos fiches, sans prix, magasin ni photo (conditions lues le 30 décembre 2026) :
// - Awin, conditions éditeur, art. 2.1, 9.2.8 et 10.1 : liens, prix et photos des annonceurs seulement sur un site exploité par l'éditeur ;
// - bol, conditions d'affiliation, art. 3.9 et 3.12 d : seulement sur les sites déclarés dans le compte ;
// - Amazon, Participation Requirements, art. 6 b : jamais de lien à notre tag sur un site qui n'est pas le nôtre.
// Accord écrit d'Awin reçu : ajouter ici l'identifiant des marchands couverts (config/merchants.mjs). La réponse donne alors, pour eux,
// le prix, le magasin et le lien affilié direct (champ offres). bol et Amazon n’y vont pas : lienAmi les écarte.
/** @type {string[]} */
export const MARCHANDS_AUTORISES = [];
export const SOURCE = "gta6secretmap";
/** Lien Awin marqué au nom du site ami (clickref : ses ventes se lisent à part dans Awin) ; null pour tout autre réseau. @param {string} u */
export const lienAmi = (u) => /^https:\/\/www\.awin1\.com\/cread\.php\?/.test(u) ? u.replace("&ued=", `&clickref=${SOURCE}&ued=`) : null;

/** @typedef {{ id: string, type: "jeu" | "console" | "casque" | "stockage" | "clavier" | "manette", plateformes: string[], nom: string, fr: string, en: string }} Choix */
/** @type {Choix[]} */
export const CHOIX = [
  { id: "bol-5026555439817", type: "jeu", plateformes: ["PS5"], nom: "Grand Theft Auto VI (code dans la boîte)", fr: "Le jeu, en boîte avec un code à télécharger.", en: "The game, boxed with a download code." },
  { id: "bol-5026555439824", type: "jeu", plateformes: ["PS5"], nom: "Grand Theft Auto VI, édition standard", fr: "Le jeu, édition standard.", en: "The game, standard edition." },
  { id: "bol-5026555431897", type: "jeu", plateformes: ["PS5"], nom: "Grand Theft Auto V", fr: "L’épisode précédent, à Los Santos.", en: "The previous game, set in Los Santos." },
  { id: "coolblue-840021", type: "jeu", plateformes: ["PS4"], nom: "Grand Theft Auto V", fr: "L’épisode précédent, version PS4.", en: "The previous game, PS4 version." },
  { id: "bol-5026555439459", type: "jeu", plateformes: ["PS5"], nom: "Red Dead Redemption", fr: "Le western de Rockstar.", en: "Rockstar’s western." },
  { id: "bol-5026555073110", type: "jeu", plateformes: ["Switch 2"], nom: "Red Dead Redemption", fr: "Le western de Rockstar, sur Switch 2.", en: "Rockstar’s western, on Switch 2." },
  { id: "bol-5026555072359", type: "jeu", plateformes: ["Switch"], nom: "Red Dead Redemption", fr: "Le western de Rockstar, sur Switch.", en: "Rockstar’s western, on Switch." },
  { id: "bol-5026555439060", type: "jeu", plateformes: ["PS5"], nom: "Mafia: The Old Country", fr: "Une histoire de mafia en Sicile.", en: "A mafia story set in Sicily." },
  { id: "bol-3391892028065", type: "jeu", plateformes: ["PS5"], nom: "Cyberpunk 2077: Ultimate Edition", fr: "Un autre monde ouvert, avec son extension.", en: "Another open world, expansion included." },
  { id: "bol-5902367649975", type: "jeu", plateformes: ["Switch 2"], nom: "Cyberpunk 2077: Ultimate Edition", fr: "Un autre monde ouvert, sur Switch 2.", en: "Another open world, on Switch 2." },
  { id: "coolblue-941836", type: "console", plateformes: ["PS5"], nom: "PlayStation 5 Slim Digital Edition", fr: "La PS5 sans lecteur de disque.", en: "The PS5 without a disc drive." },
  { id: "bol-0711719581116", type: "console", plateformes: ["PS5"], nom: "PlayStation 5 Slim, avec lecteur", fr: "La PS5 qui lit les disques.", en: "The PS5 that plays discs." },
  { id: "bol-0711719580782", type: "console", plateformes: ["PS5"], nom: "PlayStation Portal, blanc", fr: "Pour jouer à sa PS5 loin de la télé.", en: "Play your PS5 away from the TV." },
  { id: "coolblue-960015", type: "console", plateformes: ["PS5"], nom: "PlayStation Portal, Midnight Black", fr: "Pour jouer à sa PS5 loin de la télé.", en: "Play your PS5 away from the TV." },
  { id: "bol-0711719572978", type: "casque", plateformes: ["PS5"], nom: "Sony PULSE Elite", fr: "Le casque sans fil de Sony pour PS5.", en: "Sony’s wireless headset for PS5." },
  { id: "bol-0711719572992", type: "casque", plateformes: ["PS5"], nom: "Sony PULSE Explore, blanc", fr: "Les écouteurs sans fil de Sony pour PS5.", en: "Sony’s wireless earbuds for PS5." },
  { id: "vandenborre-0711719590231", type: "casque", plateformes: ["PS5"], nom: "Sony PULSE Explore, Midnight Black", fr: "Les écouteurs sans fil de Sony pour PS5.", en: "Sony’s wireless earbuds for PS5." },
  { id: "bol-5099206127326", type: "casque", plateformes: ["PS5"], nom: "Logitech Astro A50", fr: "Casque sans fil avec sa station.", en: "Wireless headset with its base station." },
  { id: "bol-5707119059510", type: "casque", plateformes: ["PS5"], nom: "SteelSeries Arctis Nova 3P", fr: "Casque pour PS5, noir.", en: "PS5 headset, black." },
  { id: "bol-8713439259773", type: "casque", plateformes: ["PS4", "PS5"], nom: "Trust GXT 499 Forta", fr: "Casque sans fil pour PS5.", en: "Wireless headset for PS5." },
  { id: "bol-0731855031023", type: "casque", plateformes: ["PS4", "PS5"], nom: "Turtle Beach Stealth 600 Gen 3, PlayStation", fr: "Casque sans fil pour PlayStation.", en: "Wireless headset for PlayStation." },
  { id: "bol-0731855021024", type: "casque", plateformes: ["Xbox"], nom: "Turtle Beach Stealth 600 Gen 3, Xbox", fr: "Casque sans fil pour Xbox.", en: "Wireless headset for Xbox." },
  { id: "bol-8713439251470", type: "casque", plateformes: ["PS4", "PS5", "PC"], nom: "Trust GXT 415 Zirox", fr: "Casque filaire, petit budget.", en: "Wired headset on a small budget." },
  { id: "bol-0889842196368", type: "manette", plateformes: ["Xbox"], nom: "Manette Xbox Elite Series 2", fr: "La manette Xbox réglable.", en: "The adjustable Xbox controller." },
  { id: "bol-0843367132225", type: "stockage", plateformes: ["PS5", "PC"], nom: "SSD Lexar NQ790 2 To", fr: "Plus de place pour les jeux sur PS5.", en: "More room for games on PS5." },
  { id: "bol-8806094594652", type: "stockage", plateformes: ["PS5", "PC"], nom: "SSD Samsung 990 PRO 2 To avec dissipateur", fr: "Plus de place pour les jeux sur PS5.", en: "More room for games on PS5." },
  { id: "vandenborre-8713439263350", type: "clavier", plateformes: ["PS5", "PC"], nom: "Clavier Trust GXT 833 Thado, blanc", fr: "Clavier compact pour PS5.", en: "Compact keyboard for PS5." },
];
