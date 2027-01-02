// Fiches mal rangées, corrigées une par une : identifiant -> bon rayon, ou null pour un accessoire qui n'a pas sa place sur le site (audit V3, 1/01/2027).
// Appliqué une fois par scripts/ranger-fiches.mjs, puis respecté par les relevés (garder.mjs, collect.mjs, tri-catalogue.mjs) : une fiche corrigée
// ne retourne pas dans son ancien rayon, un accessoire retiré ne revient pas. Les familles entières se règlent dans categories-flux.mjs et listes.mjs.
// Codes-barres que bol a attachés à l'annonce d'un autre produit (scripts/autre-produit.mjs ; adresses lues une à une le 1/01/2027) : pulls Penn Ink sous
// quatre batteries Fresh 'n Rebel, téléviseur Samsung sous un MacBook, chandelles de garage sous une plaque, canapé sous un matelas, taque au gaz sous un
// congélateur. La fiche bol est retirée, et bol n'est plus interrogé par ce code sur les fiches des autres magasins (api/fiches, market.ts).
export const CODES_BOL_FAUX = ["8720249811671", "8720249811688", "8720249811695", "8720249811701", "0194252056196", "5407006730835", "4255914400620", "8717202125289"];
const M = (rayon, ...ids) => ids.map((id) => [id, rayon]);
export const RANGEMENT = Object.fromEntries([
  // Claviers d'iPad et tablettes graphiques à brancher, rangés dans les tablettes. Le Wacom MovinkPad 11 (Android, autonome) y reste.
  ...M("claviers-souris", "coolblue-917061", "coolblue-948940", "coolblue-948941", "coolblue-948943", "coolblue-961558", "coolblue-961559", "coolblue-971169", "coolblue-971170",
    "joybuy-0195949484445", "joybuy-0195950262148", "joybuy-0195950262704", "joybuy-0195950745092", "joybuy-0195950745627", "joybuy-0195950745979",
    "vandenborre-4949268623551", "vandenborre-4949268623612", "vandenborre-4949268623629", "vandenborre-4949268623636", "vandenborre-4949268623681", "vandenborre-4949268707688"),
  ...M("microphones", "coolblue-332748", "coolblue-683966", "coolblue-831751", "vandenborre-5706991026849", "vandenborre-5706991027303", "bol-5707119043410"),
  ...M("consoles", "bol-4711377384278", "bol-0199274382575"),
  ...M("pc-bureau", "bol-0198157298231"),
  ...M("montres-connectees", "bol-0753759342890", "bol-0753759342906"),
  ...M("powerbanks", "bol-6461773565709"),
  ...M("cuiseurs", "bol-3045387290146"),
  ...M("mixeurs", "bol-3045380010376"),
  ...M("presse-agrumes", "bol-8710103642756"),
  ...M("machines-a-cafe", "bol-8004399024830", "bol-8710103994688"),
  ...M("chauffages", "bol-3121040080276", "bol-8720389041495"),
  ...M("nettoyeurs-sol", "bol-3221616163454", "bol-6979932405662", "bol-8720389042119", "bol-6976233677293"),
  ...M("televiseurs", "coolblue-987651"), // écran professionnel vendu comme TV
  // Rangées par la liste bol où elles ont été lues, vues le 1/01/2027 en comparant le début du nom au rayon.
  ...M("ecrans", "bol-0198158136709", "bol-0198158745215"),
  ...M("ordinateurs-portables", "bol-0195697845932", "bol-5397184508626", "bol-0198158683012", "bol-0199271053874", "bol-0199275385469", "bol-0199275607202"),
  ...M("claviers-souris", "bol-6152601464485", "bol-6152601477416", "bol-8806099005795", "bol-6153107789799", "bol-6153109371305"),
  ...M("aspirateurs-main", "bol-6154513755767"),
  ...M("barres-de-son", "bol-8721122417645"),
  ...M("casques-gaming", "bol-8887910060711"),
  ...M("routeurs", "bol-6947273701248"),
  ...M("grille-pain", "bol-8187246342414"),
  ...M("friteuses-air", "bol-5407006730293"),
  ...M("projecteurs", "bol-6461773277947", "bol-9331646539106"),
  ...M("grills", "bol-8711369143087"),
  // Relues le 1/01/2027 : le marchand les range parmi ses accessoires, ce sont de vrais produits. Elles restent.
  ...M("bacs-litiere", "vandenborre-6975069306278"),
  ...M("appareils-photo", "vandenborre-0027075310063"),
  ...M("friteuses-air", "vandenborre-9355973125825"),
  ...M("enceintes", "coolblue-878007"),
  ...M("grills", "vandenborre-3045380406193", "vandenborre-7333282001896", "vandenborre-7333282002183"),
  ...M("cameras-surveillance", "vandenborre-0854592007530"),
  ...M("fontaines-distributeurs", "vandenborre-6975069300597", "vandenborre-6973293807745", "vandenborre-6975069300818"),
  ...M("filtres-a-eau", "vandenborre-8057166911796", "vandenborre-8059019044057", "vandenborre-7610917250554", "vandenborre-7610917241033", "vandenborre-3465812871335"),
  ...M("crepieres-gaufriers", "vandenborre-5411397176264"),
  ...M("maison-connectee", "vandenborre-4895263603220"),
  // Accessoires : étuis, supports, stations d'accueil, perches, pièces d'ordinateur, bagues, housses, produits d'entretien, papier, stylet.
  ...M(null, "coolblue-949110", "coolblue-949111", "coolblue-949112", "coolblue-949113", "coolblue-949118", "coolblue-949119", "coolblue-894008", "coolblue-983435",
    "coolblue-964685", "coolblue-964686", "coolblue-951114", "coolblue-979472", "coolblue-971091", "coolblue-978992", "coolblue-978993", "coolblue-978994",
    "coolblue-895302", "coolblue-895304", "coolblue-928478", "coolblue-805831", "coolblue-895849", "coolblue-863506", "coolblue-971603", "vandenborre-4977766628235",
    "bol-4549292115703", "bol-1200130013669", "bol-1200130013997", "bol-1200130030796", "bol-8712285343582", "bol-4242002635170", "bol-0195949573125", "bol-5906022844194", "bol-6152502212222", "coolblue-967011"),
  // Deux annonces bol sous un code-barres : la fiche « iPhone 17 256 Go Sage » portait le code du 512 Go Blanc (Vanden Borre, Coolblue et Joybuy d'accord),
  // et son prix passait de 908 à 1 370 €. Le 512 Go Blanc renaît du flux Vanden Borre, le 256 Go Sage a déjà sa fiche.
  ...M(null, "bol-0195950644784"),
  ...M(null, ...CODES_BOL_FAUX.map((e) => `bol-${e}`)),
]);
// Fiche retirée qui a un remplaçant exact : son adresse mène à cette fiche plutôt qu'à son rayon.
export const REMPLACANTS = {
  "bol-0195950644784": "coolblue-969425",
  // Batteries vendues par Vanden Borre : sa fiche reprend l'adresse de la fiche bol.
  ...Object.fromEntries(["8720249811671", "8720249811688", "8720249811695", "8720249811701"].map((e) => [`bol-${e}`, `vandenborre-${e}`])),
};
// Listes bol : un écran ou un portable y passe parmi les smartphones. Le type écrit en tête du nom l'emporte sur la liste.
const TETES = [[/^moniteur d[’']ordinateur\b/i, "ecrans"], [/^ordinateur portable\b/i, "ordinateurs-portables"]];
// Listes de consoles de bol : ses PC Legion y passent aussi (cinq fiches le 1/01/2027). La Legion Go est une vraie console, même nommée « ordinateur portable ».
const PAS_CONSOLE = [[/\bpc de bureau\b|\blegion t\d/i, "pc-bureau"], [/^(?!.*\blegion go\b).*(?:\bordinateur portable\b|\blegion (?:\d|pro|slim))/i, "ordinateurs-portables"]];
export const rayonBol = (id, nom, liste) => RANGEMENT[id] ?? (liste === "consoles" ? PAS_CONSOLE.find(([re]) => re.test(nom))?.[1] ?? liste : undefined) ?? TETES.find(([re]) => re.test(nom))?.[1] ?? liste;
// Noms bol faux, remplacés par celui lu dans l'adresse de la page bol : le jeu A.O.T. 3 s'affichait « Nintendo Switch 2 » à 62,19 €, et la balance
// Soehnle s'appelait « Michelino Marmite à soupe ».
// Consoles DreamLand : le flux écrit « PS5 Slim Console  Disc édition Slim - 1 TB » ; le nom dit la console comme les autres magasins, pour rejoindre sa page.
// TV : une 55 pouces annoncée en 65 (la référence et l'adresse bol disent 55), trois noms sans marque ni taille.
export const NOMS = {
  "bol-8592344205507": "CHiQ M55QN9G, TV 55 pouces, QLED Mini LED, 4K, Google TV", "bol-6942147498095": "Hisense 100U7KQ, TV 100 pouces, 4K Mini-LED",
  "bol-6941948702431": "Xiaomi TV A 65 2025, 65 pouces, 4K, Google TV", "bol-8718863036877": "Philips, TV 50 pouces, 4K LED",
  "dreamland-02314143": "Sony PlayStation 5 Slim, Édition Disque, 1 To", "dreamland-02315898": "Sony PlayStation 5 Pro, 2 To, Blanc",
  "dreamland-01824575": "Nintendo Switch + Switch Sports + 12 mois de Nintendo Switch Online", "dreamland-01824582": "Nintendo Switch OLED + Super Mario Bros. Wonder + 12 mois de Nintendo Switch Online",
  // Deux consoles différentes sous le même nom français, « Sony Playstation 5 Slim, Noir, Blanc, 16384 Mo… » ; les noms néerlandais de bol les distinguent.
  "bol-0711719022633": "PlayStation 5, Édition Digital, Slim, Pack 2 DualSense", "bol-0711719581116": "PlayStation 5, Édition Disque, Slim, Pack 2 DualSense",
  "dreamland-02427768": "Nintendo Switch + Mario Kart 8 Deluxe, Rouge/Bleu",
  "bol-5060327538520": "A.O.T. 3, Nintendo Switch 2", "bol-4006501615152": "Soehnle Page Compact 300 balance de cuisine électronique, noir" };
