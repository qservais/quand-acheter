// Type du produit affiché devant son nom là où plusieurs rayons se côtoient (marque, magasin, recherche, soldes…) : « Smeg COF01BLEU » -> « Four Smeg COF01BLEU ».
// [rayon, type, mots (sans accents, en minuscules) qui disent déjà ce que c'est, en français, néerlandais ou anglais].
// Rayons qui mélangent plusieurs objets (stockage, coiffure, rasoirs et tondeuses, outillage, téléviseurs et casques TV…) : absents, un type y serait parfois faux.
// Un nom bavard dit déjà ce qu'est le produit, et c'est là que se cachent les intrus d'un rayon (« Cuisine extérieure » parmi les barbecues) : pas de type non plus.
const TYPES = [
  ["ordinateurs-portables", "PC portable", /portable|laptop|notebook|macbook|chromebook|ultrabook|\bpc\b|ordinateur|tablet|surface/],
  ["pc-bureau", "PC", /\bpc\b|ordinateur|computer|desktop|imac|mac (?:mini|studio)|all-in-one|tout-en-un|\bnuc\b|workstation|station/],
  ["ecrans", "Écran", /ecran|monit|scherm|display|televis|\btv\b/],
  ["projecteurs", "Projecteur", /project|proyector|beamer/],
  ["barres-de-son", "Barre de son", /barr[ae]|parleur|theatre|soundbar|cinema|bass|caisson|subwoofer|surround|speaker|enceinte/],
  ["platines-vinyles", "Platine vinyle", /platine|vinyl|tourne|platenspeler|turntable|record|pick-?up|grammo|gramophone/],
  ["imprimantes", "Imprimante", /impr[ie]|printer|scanner/],
  ["cartouches-encre", "Cartouche", /cartouche|cartridge|toner|encre|\binkt?\b|patrone|tambour|drum/],
  ["objectifs", "Objectif", /objecti|\blens|teleconvert|bague|filtre|adapt/],
  ["lave-linge", "Lave-linge", /lave[- ]?linge|laver|wasmachine|washing|washer|wasautomaat|laveuse|mini-?machine|essoreuse/],
  ["seche-linge", "Sèche-linge", /seche[- ]?linge|laver|lave[- ]?linge|droger|droogkast|dryer|droogautomaat|sechoir|condens/],
  ["lave-linge-sechants", "Lave-linge séchant", /sechan|laver|droog|dryer|lave-?linge|seche-?linge|was-/],
  ["lave-vaisselle", "Lave-vaisselle", /vaisselle|vaatwas|afwas|dishwash/],
  ["refrigerateurs", "Réfrigérateur", /refrig|frigo|koel|fridge|congel|combine|side.by.side|vries|cooler|glaciere|minibar|bar\b/],
  ["congelateurs", "Congélateur", /congel|vries|freezer|diepvries/],
  ["fours", "Four", /\bfours?\b|oven/],
  ["micro-ondes", "Micro-ondes", /micro-?ond|magnetron|microgolf|microwave|\bfours?\b|oven/],
  ["cuisinieres", "Cuisinière", /cuisinier|gazinier|poele|fornuis|cooker|piano|rechaud|plaque|taque|kookplaat|four\b/],
  ["taques", "Taque de cuisson", /taque|plaque|table|kookplaat|cuisson|cooktop|\bhob\b|rechaud|kook|foyer|gaz\b/],
  ["hottes", "Hotte", /hotte|afzuig|damp|wasem|hood|aspir/],
  ["machines-a-cafe", "Machine à café", /cafe|koffie|coffee|espresso|expresso|nespresso|senseo|dolce|tassimo|percolat|moulin|mousseur|barista|filt/],
  ["cafetieres", "Cafetière", /cafe|\bthe\b|robotea|koffie|coffee|percolat|espresso|expresso|filt|moulin|french press|moka/],
  ["bouilloires", "Bouilloire", /bouill|brita|\beau\b|water|plongeur|waterkok|kettle|theiere|the\b|tea|chauffe/],
  ["grille-pain", "Grille-pain", /grille|toast|broodrooster|pain/],
  ["friteuses-air", "Friteuse", /frit|fry|frie|four\b|oven/],
  ["blenders", "Blender", /blend|melang|mixeur|mixer|smoothie|soup/],
  ["robots-patissiers", "Robot pâtissier", /robot|patiss|milkshake|batteur|pate\b|melang|petrin|mixe|mixer|keukenmachine|kitchen machine|machine de cuisine|bol\b|fouet|accessoire/],
  ["presse-agrumes", "Presse-agrumes", /presse|citrus|juice|jus\b|pers\b|extract|centrifug|sap/],
  ["sorbetieres", "Sorbetière", /sorbet|glace|ijs|ice|yaourt/],
  ["balances-cuisine", "Balance de cuisine", /balance|weeg|scale|pese/],
  ["caves-a-vin", "Cave à vin", /cave|vin\b|vins\b|wijn|wine|refrig|bouteille/],
  ["aspirateurs-robots", "Aspirateur robot", /robot|aspir|stofzuig|vacuum|serpill/],
  ["aspirateurs-balais", "Aspirateur balai", /aspir|stofzuig|steelstof|vacuum|balai|laveur|nettoy/],
  ["aspirateurs-traineaux", "Aspirateur", /aspir|stofzuig|vacuum|\bsacs?\b/],
  ["aspirateurs-main", "Aspirateur à main", /aspir|zuiger|kruimel|vacuum|ramasse|dief/],
  ["aspirateurs-eau", "Aspirateur eau et poussière", /aspir|zuiger|vacuum/],
  ["nettoyeurs-sol", "Nettoyeur de sol", /nettoy|laveu|reinig|clean(?:er|ing)|aspir|serpill|balai|vloer|zuiger|vapeur|stoom/],
  ["deshumidificateurs", "Déshumidificateur", /humid|ontvocht|absorb|ventil/],
  ["purificateurs-air", "Purificateur d’air", /purif|reinig|epurat|filt/],
  ["trottinettes", "Trottinette électrique", /trottin|step|scooter|gyro|casque/],
];
// Mots en minuscules qui ne décrivent pas l'objet : couleur, matière, pose, unité.
const NEUTRES = /^(?:noire?|blanche?|gris|bleu|rouge|vert|rose|argent|acier|inoxydable|inox|avec|sans|pose|libre|pouces?|pixels|litres|serie|edition|kleur|zwart|wit|largeur|chaleur|pompe|charge|avant|vapeur|nm|annum)$/;
const bavard = (nom) => nom.split(/[^\p{L}]+/u).some((w) => /^\p{Ll}{4,}$/u.test(w) && !NEUTRES.test(plat(w)));
const plat = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const PAR = new Map(TYPES.map(([r, t, mots]) => [r, { t, mots }]));
/** @param {string} nom @param {string | undefined} rayon @returns {string} le type à écrire devant le nom, ou "" si le nom le dit déjà (ou si le rayon n'en a pas) */
export const typeDe = (nom, rayon) => { const x = PAR.get(rayon); return x && !x.mots.test(plat(nom)) && !bavard(nom) ? x.t : ""; };
// Rayons où le numéro est le nom du produit (« HP 302 », « Epson ET-2870 », « Canon RF 50mm ») : la référence reste affichée dans les listes.
const NUMERO_UTILE = new Set(["ordinateurs-portables", "pc-bureau", "ecrans", "projecteurs", "barres-de-son", "platines-vinyles", "imprimantes", "cartouches-encre", "objectifs", "trottinettes"]);
const UNITE = /^(?:[\d.,x/-]+(?:w|kw|v|l|kg|g|cm|mm|m|hz|kwh|db|pa|kpa|ml|bar|min|h|rpm|btu|mah|part)|\d+v\/.*|hepa.*|\d+-?(?:in|en)-?\d.*)$/i;
// Référence d'un seul tenant (« COF01BLEU », « HD7461/00 ») : 6 signes ou plus, majuscules et au moins deux chiffres.
const reference = (w) => w.length >= 6 && /^[A-Z0-9][A-Za-z0-9/.+-]*$/.test(w) && /[A-Z]/.test(w) && (w.match(/\d/g) ?? []).length >= 2 && !/[a-z]{3}/.test(w) && !UNITE.test(w);
// Référence en plusieurs morceaux, juste après la marque (« Miele KM 7363 FL », « De'Longhi Nsl 590 NC BE »).
const MORCEAUX = /^(\S+ )(?!(?:XL|XXL|Pro|Plus|Max|Mini|Duo|One|Page|Look|Noir|Gris|Inox) )[A-Z][A-Za-z]{0,3} \d{3,4}(?=[ ,]|$)(?! (?:W|L|l|kg|g|cm|mm|m|ml|tr|Pa|V)\b)(?: (?=[A-Z0-9]*[A-Z])[A-Z0-9/]{1,4}(?=[ ,]|$)| (?:Obsw|SCVi|SCi|Vi|i|Wcs|Wws|Ads)\b)*/;
/**
 * Nom d'un produit dans une liste : sans la référence du modèle (électroménager), et avec son type si la page mêle plusieurs rayons ou s'il ne reste que la marque.
 * La fiche garde le nom complet. Si rien ne dirait plus ce que c'est, la référence reste.
 * @param {string} nom @param {string | undefined} rayon @param {boolean} [mele] @returns {{ type: string, nom: string }}
 */
export function enListe(nom, rayon, mele = false) {
  const type = typeDe(nom, rayon), garde = { type: mele ? type : "", nom };
  if (!PAR.has(rayon) || NUMERO_UTILE.has(rayon)) return garde;
  // « § » marque la place d'une référence retirée : la ponctuation qui l'entourait part avec elle.
  const trous = nom.replace(MORCEAUX, "$1§").split(" ").map((w, i) => { const m = w.replace(/\([A-Z0-9/]{1,3}\)(?=,?$)/, "").match(/^(.*?)([),]*)$/); return i > 0 && reference(m[1].replace(/^\(/, "")) ? `§${m[2].replace(/\)/g, "")}` : w; }).join(" ");
  if (!trous.includes("§")) return garde;
  const court = trous.replace(/(?: §)+/g, " §").replace(/(?:,| [-–/+])? §(?: [-–/](?= ))?/g, (m, i, s) => m[0] === "," && s[i + m.length] !== "," ? "," : "").replace(/\s+/g, " ").replace(/(?:\s[/+]|[\s,–-])+$/, "").trim();
  // Référence retirée : le nom doit dire ce que c'est, même bavard (« Samsung, Entièrement intégré » -> « Lave-vaisselle Samsung, Entièrement intégré »).
  const x = PAR.get(rayon), t = x.mots.test(plat(court)) ? "" : x.t, nu = court.split(" ").length <= 2;
  return !court || (nu && !t) ? garde : { type: mele || nu ? t : "", nom: court };
}
