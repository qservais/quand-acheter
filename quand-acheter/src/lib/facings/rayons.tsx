import type { Product } from "@/lib/data";
import type { Facing, Opt, Repere } from "./types";
// Filtres propres à des rayons sans autre présentation : ce que le nom dit du produit (type, connexion, plateforme…).
// Une option qui ne trouve pas au moins 3 produits du rayon n'est pas montrée (voir la page du rayon).
type T = RegExp | ((n: string, p: Product) => boolean);
type R = [id: string, nom: string, opts: [v: string, l: string, re: T][]];
const t = (re: T) => typeof re === "function" ? re : (n: string) => re.test(n);
const SANS_FIL = /\b(?:sans[- ]fil|wireless|wirel|bluetooth|bt|lightspeed|2[.,]4 ?ghz|dongle|hyperspeed)\b/i;
const FILAIRE = /\b(?:filaire|wired|jack|usb)\b/i;
const TABLE: Record<string, R[]> = {
  "ecouteurs-casques": [
    ["forme", "Forme", [
      ["intra", "Écouteurs intra", (n) => /\b(?:buds?|airpods|earbuds|intra|in-ear|liberty|wf-|true wireless|tws|jbuds|tune (?:flex|beam|buds)|live (?:beam|buds|flex)|quietcomfort (?:ultra )?(?:earbuds|sc)|écouteurs?)\b/i.test(n) && !/\bairpods max\b/i.test(n)],
      ["casque", "Casque", /\b(?:casque|headphones?|over-ear|on-ear|wh-|airpods max|space one|q\d{2}|qc ?\d{2}|quietcomfort (?:ultra )?(?:headphones|45)|crusher|tune \d{3}|live \d{3}|tour one|momentum \d|aventho|px\d|major|monitor)\b/i],
      ["ouvert", "Oreilles libres", /\b(?:open[- ]?ear|ouvert|conduction|openrun|openfit|sense lite|aeropex)\b/i],
      ["sport", "Sport", /\b(?:sport|openrun|endurance|powerbeats|reflect)\b/i]]],
    ["anc", "Réduction de bruit", [
      ["anc", "Avec réduction active", /\b(?:anc|nc|noise cancel\w*|réduction (?:active )?d[eu] bruit|quietcomfort|wh-1000\w*|wf-1000\w*|airpods pro|airpods max|momentum)\b/i], ["sans", "Sans réduction active", (n) => !/\b(?:anc|nc|noise cancel\w*|réduction|quietcomfort|wh-1000\w*|wf-1000\w*|airpods pro|airpods max|momentum)\b/i.test(n)]]],
  ],
  "casques-gaming": [
    ["cnx", "Connexion", [["sans", "Sans fil", SANS_FIL], ["fil", "Filaire", (n) => !SANS_FIL.test(n)]]],
    ["plate", "Plateforme", [["ps", "PlayStation", /\b(?:ps[45]|playstation)\b/i], ["xbox", "Xbox", /\bxbox\b|\bnova \d+x\b/i], ["switch", "Switch", /\b(?:switch|nintendo)\b/i]]],
  ],
  "claviers-souris": [
    ["type", "Type", [
      ["combo", "Clavier + souris", (n) => /\b(?:combo|ensemble|desktop set)\b/i.test(n) || (/\b(?:clavier|keyboard)\b/i.test(n) && /\b(?:souris|mouse)\b/i.test(n))],
      ["clavier", "Clavier", (n) => /\b(?:clavier|keyboard|keys|apex\w*|mx keys|azerty|qwerty|tkl|\d{2} ?%)/i.test(n) && !/\b(?:souris|mouse|combo)\b/i.test(n)],
      ["souris", "Souris", (n) => /\b(?:souris|mouse|deathadder|viper|basilisk|g\d{3}|m\d{3}|mx (?:master|anywhere)|pebble)\b/i.test(n) && !/\b(?:clavier|keyboard|combo)\b/i.test(n)]]],
    ["cnx", "Connexion", [["sans", "Sans fil", SANS_FIL], ["fil", "Filaire", (n) => FILAIRE.test(n) && !SANS_FIL.test(n)]]],
    ["usage", "Usage", [["gaming", "Gaming", /\b(?:gaming|gamer|razer|steelseries|apex\w*|hyperx|corsair|roccat|rgb|mécanique|mechanical|deathadder|viper)\b/i], ["bureau", "Bureau", (n) => !/\b(?:gaming|gamer|razer|steelseries|hyperx|corsair|roccat|rgb|mécanique|mechanical)\b/i.test(n)]]],
  ],
  enceintes: [
    ["type", "Type", [
      ["portable", "Portable (batterie)", /\b(?:charge|flip|clip|go \d|grip|boom|wonderboom|megaboom|soundlink|emberton|willen|middleton|xtreme|partybox|party|portable|roam|move|bt speaker|étanche|outdoor)\b/i],
      ["maison", "Pour la maison", /\b(?:sonos|homepod|home|echo|nest|era|five|woburn|stanmore|acton|phantom|music system)\b/i]]],
    ["assistant", "Assistant vocal", [["oui", "Alexa, Google ou Siri", /\b(?:alexa|echo|google|nest|gemini|homepod|siri|era \d{3}|smart speaker)\b/i], ["non", "Sans assistant", (n) => !/\b(?:alexa|echo|google|nest|gemini|homepod|siri|era \d{3}|smart speaker)\b/i.test(n)]]],
  ],
  "jeux-video": [
    ["plate", "Console", [
      ["switch2", "Switch 2", /\bswitch ?2\b/i], ["switch", "Switch", (n) => /\bswitch\b/i.test(n) && !/\bswitch ?2\b/i.test(n)],
      ["ps5", "PS5", /\b(?:ps5|playstation 5)\b/i], ["ps4", "PS4", /\b(?:ps4|playstation 4)\b/i], ["xbox", "Xbox", /\bxbox\b/i], ["pc", "PC", /\bpc\b/i]]],
  ],
  consoles: [
    ["fam", "Console", [
      ["switch2", "Switch 2", /\bswitch ?2\b/i], ["switch", "Switch et Switch Lite", (n) => /\bswitch\b/i.test(n) && !/\bswitch ?2\b/i.test(n)],
      ["ps5", "PlayStation 5", /\b(?:ps5|playstation 5)\b/i], ["xbox", "Xbox", /\bxbox\b/i], ["pc", "Console PC portable", /\b(?:steam deck|rog ally|rog xbox ally|legion go|claw)\b/i]]],
  ],
  "appareils-photo": [
    ["type", "Type", [
      ["hybride", "Hybride", /\b(?:hybride|mirrorless|alpha|a\d{4}|a7\w*|zv-e\d+|eos r\w*|z ?\d{1,2}\w*|z ?fc|x-?[sth] ?\d+|x100\w*|om-?d|e-m\d+|om-\d)\b/i],
      ["reflex", "Reflex", /\b(?:reflex|dslr|eos \d{3,4}d|d\d{3,4})\b/i],
      ["compact", "Compact", /\b(?:compact|pixpro|powershot|tz\d+|zv-1\w*|rx100\w*|coolpix|g7 x)\b/i],
      ["instant", "Instantané", /\b(?:instax|polaroid|instantané|printomatic)\b/i]]],
    ["kit", "Objectif", [["kit", "Avec objectif", /(?:\+|\bkit\b|\bobjectif\b|\d+-\d+ ?mm)/i], ["nu", "Boîtier nu", (n) => /\b(?:boîtier|body)\b/i.test(n) && !/(?:\+|\bkit\b|\d+-\d+ ?mm)/i.test(n)]]],
  ],
  "aspirateurs-robots": [
    ["lave", "Lavage des sols", [["oui", "Aspire et lave", /\b(?:mop\w*|serpillière|lave|lavage|combo|omni\w*|ultra|qrevo|wash|nettoyage)\b/i], ["non", "Aspire seulement", (n) => !/\b(?:mop\w*|serpillière|lave|lavage|combo|omni\w*|ultra|qrevo|wash|nettoyage)\b/i.test(n)]]],
    ["station", "Station", [["auto", "Vidange automatique", /\b(?:omni\w*|ultra|dock|station|vidange|auto-?empty|clean base|qrevo|complete)\b/i], ["non", "Sans station", (n) => !/\b(?:omni\w*|ultra|dock|station|vidange|auto-?empty|clean base|qrevo|complete)\b/i.test(n)]]],
  ],
  "machines-a-cafe": [
    ["type", "Type", [
      ["capsules", "Capsules ou dosettes", /\b(?:nespresso|vertuo|dolce gusto|senseo|tassimo|capsules?|dosettes?|essenza|inissia|citiz|pixie)\b/i],
      ["auto", "Broyeur automatique", (n) => /\b(?:entièrement automatique|broyeur|lattego|jura|ecam|magnifica|dinamica|eletta|rivelia|melitta|purista|barista touch|ep\d{4}|ea\d{3}|baristina)\b/i.test(n) && !/\b(?:nespresso|dolce gusto|senseo)\b/i.test(n)],
      ["manuel", "Expresso porte-filtre", /\b(?:dedica|bambino|barista express|semi-automatique|porte-filtre|manuelle?)\b/i]]],
    ["lait", "Lait", [["oui", "Mousse de lait intégrée", /\b(?:latte\w*|cappuccino|milk|lait|mousseur)\b/i], ["non", "Sans mousseur", (n) => !/\b(?:latte\w*|cappuccino|milk|lait|mousseur)\b/i.test(n)]]],
  ],
};
const reperes = (cat: string): Repere[] => (TABLE[cat] ?? []).map(([id, nom, opts]) => ({ id, nom, opts: opts.map(([v, l, re]): Opt => ({ v, l, t: (n, p) => t(re)(n.replace(/[’]/g, "'"), p) })) }));
export const rayons: Facing = { id: "rayons", cats: Object.keys(TABLE), reperes };
