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
