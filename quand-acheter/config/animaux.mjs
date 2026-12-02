// Rayons animaux suivis. n : pages lues chez Zooplus, fiches chez Maxi Zoo.
const RIEN = /(?!)/, PIECE = /tapis|alèse|alese|pelle|filtre|sac[s-]|sachet|rechange|recharge|spray|désodorisant|desodorisant|porte-|brosse|roulette|griffoir de|coussin|housse/i;
export const ZOO = [
  { chemin: "chats/croquettes_chat", cat: "croquettes-chat", n: 5, non: /distributeur|boîte|gamelle/i, min: 5 },
  { chemin: "chiens/croquettes_chien", cat: "croquettes-chien", n: 5, non: /distributeur|boîte|gamelle/i, min: 5 },
  { chemin: "chats/boites_sachets_barquettes_chat", cat: "patees-chat", n: 3, non: /distributeur|gamelle/i, min: 5 },
  { chemin: "chiens/corbeilles_paniers_chien", cat: "couchages-animaux", n: 3, non: /housse|rechange|couverture/i, min: 15 },
  { chemin: "chiens/cages_caisses_transport", cat: "transport-animaux", n: 2, non: /rechange|coussin|tapis|roulette/i, min: 15 },
  { chemin: "chats/litiere_chat", cat: "litieres-chat", n: 4, non: /oiseau|rongeur|^sac |pelle|tapis|bac |maison de toilette|désodor|spray/i, min: 3 },
  { chemin: "chats/maison_toilette_bac_litiere_caisse_chat", cat: "bacs-litiere", n: 3, non: PIECE, min: 8 },
  { chemin: "chats/ecuelles_distributeurs_nourriture_chat/fontaines_chat", cat: "fontaines-distributeurs", n: 2, non: PIECE, min: 12 },
  { chemin: "chats/ecuelles_distributeurs_nourriture_chat/distributeur_nourriture_chat", cat: "fontaines-distributeurs", n: 2, non: PIECE, min: 12 },
  { chemin: "chats/arbre_a_chat", cat: "arbres-chat", n: 3, non: /rechange|remplacement|corde|coussin|hamac|planche|carton|jouet/i, min: 25 },
];
export const MAXI = [
  { re: /\/fr\/p\/(?!.*(bac|pelle|tapis|lapin|rongeur|hamster|oiseau|furet|cobaye|poule|chinchilla|foin|copeaux|chanvre)).*liti[eè]?re/i, cat: "litieres-chat", non: /filtre|sac-|sacs|spray|desodor|dsodor|toilette|-tui|petits-animaux|granul|mlange|sous-lit|de-surface|real-nature/i, n: 90 },
  { re: /\/fr\/p\/.*(bac--litire|maison-de-toilette|toilettes?-pour-chat|bac--liti)/i, cat: "bacs-litiere", non: /filtre|tapis|pelle|sac|porte|charbon|rechange|couvercle|capot/i, n: 70 },
  { re: /\/fr\/p\/.*(fontaine--(eau|boire)|distributeur-(automatique|de-nourriture|deau|de-croquettes)|smart-distributeur)/i, cat: "fontaines-distributeurs", non: /filtre|rechange|cureuil|boules|rpandre|graines|bols|oiseau|sacs|rongeur|lapin|cage/i, n: 40 },
  { re: /\/fr\/p\/.*arbre--chat/i, cat: "arbres-chat", non: /rechange|coussin|poteau|corde|remplacement/i, n: 40 },
];
// zooplus.nl, pour le site néerlandais. oui : le nom doit correspondre (pages de rayon mêlées d'accessoires).
const PIECE_NL = /\bmat\b|matten|schep|zakjes|zakken|filter|vervang|reserve|onderde(e|le)l|navul|spray|geur(?!.*vulling)|hoes|borstel|kussen voor|deksel|wieltjes/i;
export const ZOO_NL = [
  { chemin: "katten/kattenvoer_droog", cat: "croquettes-chat", n: 5, non: /voerbak|automaat|container|bewaar|adventskalender/i, min: 5 },
  { chemin: "honden/hondenvoer_droog", cat: "croquettes-chien", n: 5, non: /voerbak|automaat|container|bewaar|adventskalender/i, min: 5 },
  { chemin: "katten/kattenvoer_blik", cat: "patees-chat", n: 3, non: /voerbak|automaat/i, min: 5 },
  { chemin: "honden/slaapplaats/hondenmanden", cat: "couchages-animaux", n: 3, oui: /mand|bed|kussen|sofa|matras|ligplaats|bank/i, non: /hoes|vervang|deken|reserve|voor hondenbench/i, min: 15 },
  { chemin: "honden/benches/alle_benches", cat: "transport-animaux", n: 2, oui: /bench|transport|box|kooi|draagtas|kennel/i, non: /kussen|deken|hoes|mat\b|vervang|zakje|fietslijn|loopplank/i, min: 15 },
  { chemin: "katten/kattenbakvulling", cat: "litieres-chat", n: 4, non: /schep|\bmat\b|zakken|spray|deodor|kattenbak met|toilet/i, min: 3 },
  { chemin: "katten/kattenbak_kattenverzorging/alle_kattenbakken", cat: "bacs-litiere", n: 3, oui: /kattenbak|toilet/i, non: PIECE_NL, min: 8 },
  { chemin: "katten/voerbak/kattendrenkplaats", cat: "fontaines-distributeurs", n: 2, oui: /fontein/i, non: PIECE_NL, min: 12 },
  { chemin: "katten/voerbak/voerautomaten", cat: "fontaines-distributeurs", n: 2, oui: /automaat|dispenser|feeder/i, non: /vervang|kommen|\bkom\b|filter|batterij|voerbak slow/i, min: 12 },
  { chemin: "katten/krabpaal_krabmeubels/bekijk_alles", cat: "arbres-chat", n: 3, oui: /krabpaal|krabboom|kattenboom|kattentoren/i, non: /vervang|onderde(e|le)l|touw|sisal|hangmat|plank|karton|speeltje|reserve/i, min: 25 },
];
