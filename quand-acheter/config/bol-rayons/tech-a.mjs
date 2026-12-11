// Rayons « Téléphonie et informatique » alimentés par bol (format : voir config/bol.mjs).
export default {
  // bol : « Smartphones » (bol.com/be/fr/l/smartphones/4010/) ; écarte les versions d'importation hors UE.
  smartphones: { cats: ["4010"], max: 300, exclut: /moyen-orient|version (internationale|globale|asiatique)|global version/i },
  // bol : « Tablettes » (bol.com/be/fr/l/tablettes/10656/)
  tablettes: { cats: ["10656"], max: 200 },
  // bol : « Montres connectées » (bol.com/be/fr/l/montres-connectees/18157/) ; mêle bagues (Oura), Whoop, montres Ice-Watch et bracelets.
  "montres-connectees": { cats: ["18157"], max: 200, exclut: /\bice-watch\b|^bracelet|\boura\b|\bwhoop\b/i },
  // bol : « Liseuses » (bol.com/be/fr/l/liseuses/10681/)
  liseuses: { cats: ["10681"], max: 200 },
  // bol : « Powerbanks » (bol.com/be/fr/l/powerbanks/18135/) ; beaucoup de vendeurs sans marque, une seule page.
  powerbanks: { cats: ["18135"], max: 100, exclut: /power ?station|station (électrique|d'énergie)|générateur/i },
  // bol : « Téléphones fixes » (bol.com/be/fr/l/telephones-fixes/7194/) ; mêle des haut-parleurs de conférence (Jabra Speak).
  "telephones-fixes": { cats: ["7194"], max: 200, exclut: /\bjabra\b|\bspeak \d|\bcasque\b|headset/i },
  // bol : « Ordinateurs portables » (bol.com/be/fr/l/ordinateurs-portables/4770/)
  "ordinateurs-portables": { cats: ["4770"], max: 300 },
  // bol : « Moniteurs » (bol.com/be/fr/l/moniteurs/10460/)
  ecrans: { cats: ["10460"], max: 250 },
  // bol : « Ordinateurs de bureau » (bol.com/be/fr/l/ordinateurs-de-bureau/16347/)
  "pc-bureau": { cats: ["16347"], max: 160 },
  // bol : « Imprimantes » (bol.com/be/fr/l/imprimantes/16351/)
  imprimantes: { cats: ["16351"], max: 200 },
  // bol : « Claviers » (bol.com/be/fr/l/claviers/7089/) et « Souris » (bol.com/be/fr/l/souris/7086/) ; écarte switchs, keycaps, repose-poignets.
  "claviers-souris": { cats: ["7089", "7086"], max: 120, exclut: /^(switch|keycaps?)\b|\bkeycaps?\b|repose-poignets?|tapis de souris/i },
  // bol : « Disques durs » (bol.com/be/fr/l/disques-durs/38835/) et « SSD » (bol.com/be/fr/l/ssd/38836/), internes et externes.
  stockage: { cats: ["38835", "38836"], max: 80, exclut: /\(2 x 500 go\)|station d'accueil|\bdock\b|^boîtier/i },
  // bol : « Routeurs » (bol.com/be/fr/l/routeurs/7097/) ; comprend le wifi maillé (Deco) et les routeurs 4G.
  routeurs: { cats: ["7097"], max: 100 },
  // bol : « Cartes mémoires » (bol.com/be/fr/l/cartes-memoire/4076/) et « Clés USB » (bol.com/be/fr/l/cles-usb/7117/) ; écarte lecteurs de cartes, adaptateurs, lots.
  "cartes-memoire": { cats: ["4076", "7117"], max: 80, exclut: /lecteur de cartes?|card reader|kaartlezer|\beid\b|convertisseur|\bhub\b|adaptateur otg|\d+ pièces|boîte de \d+|lot de \d+/i },
  // bol : « Cartouches » (bol.com/be/fr/l/cartouches/7344/) et « Toners » (bol.com/be/fr/l/toners/7345/) ; max bas, écarte les compatibles qui ne disent pas « compatible ».
  "cartouches-encre": { cats: ["7344", "7345"], max: 60, exclut: /\b(alternatives?|remplace|inkfind|inktdag|inkday|huismerk|toners-kopen)\b|marque privée|étiquette privée/i },
};
