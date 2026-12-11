// Flux produits Effinity (scripts/effinity.mjs) : rayons des fiches créées, par marchand (champ effinity de config/merchants.mjs).
// Seulement des rayons existants, et seulement quand le produit y a vraiment sa place : chaque règle demande la catégorie du flux
// (« catégorie > sous-catégorie > sous-sous-catégorie », cat) et des mots du nom (nom) ; exclut écarte accessoires, pièces et produits voisins.
// La première règle qui convient donne le rayon ; un produit sans règle n'a pas de fiche. Le prix plancher est celui du rayon (minPrice, config/categories.mjs).
// Le classement par mots-clés du site (categorize, config/categories.mjs) range mal ce catalogue (« Tonnelle … 2 Tablettes » en tablettes,
// « Bureau d'ordinateur » en ordinateurs portables) : il ne sert ici que de garde-fou (un produit qu'il range dans un autre rayon n'a pas de fiche).
//   fiches : fiches du marchand gardées au plus (relevées ces 10 derniers jours), parRayon : au plus par rayon (sauf max propre à une règle).
export const EFFINITY = {
  costway: {
    fiches: 300, parRayon: 25,
    regles: [
      // Meubles
      { rayon: "canapes", cat: /^Meubles > Salon > Canapés/, nom: /canap|méridienne|chauffeuse|futon|banquette/i, exclut: /housse|enfant|chien|chat/i },
      { rayon: "lits", cat: /^Meubles > Chambre > Lits et Cadres de Lit/, nom: /\blits?\b|cadre de lit|sommier/i, exclut: /enfant|bébé|^tête de lit|barrière|chien|chat|camp|chaise longue|lit de jour|extérieur/i },
      { rayon: "matelas", cat: /^Meubles > Chambre > (Matelas|Literie)/, nom: /^matelas/i, exclut: /protège|surmatelas|sur-matelas|housse|gonflable|enfant|bébé/i },
      { rayon: "bureaux", cat: /^Meubles > Bureau > (Bureaux|Sièges de Bureau|Chaises Gamer)/, nom: /bureau|chaise|fauteuil|siège|tabouret/i, exclut: /enfant|tapis|repose|accoudoir|organisateur/i },
      { rayon: "armoires-dressings", cat: /^Meubles > Chambre > Rangement de Vêtement/, nom: /armoire|penderie|dressing/i, exclut: /enfant|bijou/i },
      { rayon: "dessertes", cat: /^Meubles > Meubles de Salle à Manger > Dessertes et Îlots Centraux/, nom: /desserte|chariot|îlot/i, exclut: /courses|caddie|noël/i },
      // Jardin, sport et loisirs
      { rayon: "barbecues", cat: /^(Sports et Plein Air > Camping et Randonnée > Barbecues|Jardin)/, nom: /^barbecue|^grill|^plancha/i, exclut: /housse|tonnelle|abri|ustensile|accessoire|brosse|pince/i },
      { rayon: "fitness", cat: /^Sports et Plein Air > (Fitness|Musculation|Danse, Gym et Yoga > Gymnastique)/, nom: /tapis de course|vélo|elliptique|stepper|rameur|banc de musculation|station de musculation|appareil/i, exclut: /tapis de sol|tapis de yoga|haltère seul/i },
      { rayon: "echelles", nom: /^(échelle|escabeau)/i, exclut: /piscine|lit|enfant|décorati|moteur|pâtissière/i },
      // Animaux
      { rayon: "arbres-chat", cat: /^Animalerie > Chats/, nom: /arbre à chat|arbre pour chat|tour à chat|griffoir/i, exclut: /^griffoir en carton/i },
      { rayon: "bacs-litiere", cat: /^Animalerie > Chats/, nom: /toilette|litière/i, exclut: /tapis|pelle|sac/i },
      { rayon: "couchages-animaux", cat: /^Animalerie/, nom: /^(lit|panier|coussin|couchage|canapé|matelas)\b/i, exclut: /niche|cage|parc|transport/i },
      { rayon: "transport-animaux", cat: /^Animalerie/, nom: /transport|poussette pour (chien|chat|animal)|sac à dos pour (chien|chat)/i, exclut: /^lit/i },
      // Bébé
      { rayon: "poussettes", cat: /^Bébés et Puériculture > Poussettes pour Bébés/, nom: /^poussette/i, exclut: /poupée|jouet|chancelière|ombrelle/i },
      // Électroménager
      { rayon: "deshumidificateurs", nom: /^d[ée]shumidificateur/i },
      { rayon: "climatiseurs", cat: /^Électroménagers/, nom: /^(climatiseur|ventilateur)/i },
      { rayon: "chauffages", cat: /^Électroménagers > (Chauffage|Électroménagers > )/, nom: /^(chauffage|radiateur|convecteur|cheminée électrique|insert de cheminée|\d+'' cheminée électrique|cheminée compatible)/i, exclut: /écran|pare-étincelles|tapis chauffant/i },
      { rayon: "friteuses-air", nom: /friteuse (à|a) air|friteuse sans huile|air ?fryer/i, exclut: /four/i },
      { rayon: "nettoyeurs-vapeur", nom: /^(nettoyeur|balai|détachant) (à |a )?vapeur|^nettoyeur vapeur/i },
      { rayon: "machines-a-cafe", nom: /^machine (à|a) (café|expresso|espresso)/i },
      { rayon: "sorbetieres", nom: /^sorbetière/i },
      { rayon: "lave-vaisselle", nom: /^lave-vaisselle/i },
      { rayon: "seche-linge", nom: /^sèche-linge/i },
      { rayon: "lave-linge", nom: /^(mini )?machine à laver|^lave-linge/i },
      { rayon: "refrigerateurs", nom: /^(mini[- ])?(réfrigérateur|frigo)/i, exclut: /cave à vin|glacière/i },
      { rayon: "caves-a-vin", nom: /^cave à vin/i },
      { rayon: "filtres-a-eau", nom: /osmose inverse|^filtre à eau/i, exclut: /remplacement|cartouche/i },
      { rayon: "crepieres-gaufriers", nom: /^(gaufrier|appareil à gaufres|crêpière)/i },
      { rayon: "robots-cuisine", nom: /^robot de cuisine/i },
      { rayon: "grills", cat: /^Électroménagers/, nom: /^(\d+ ?W )?(plancha|gril\b|appareil à raclette)/i, exclut: /barbecue|tonnelle/i },
      { rayon: "grille-pain", nom: /^(\d+ ?W )?grille[- ]pain/i },
      { rayon: "cafetieres", nom: /^cafetière/i },
      { rayon: "blenders", nom: /^(blender|machine à smoothie)/i },
      { rayon: "mixeurs", nom: /^mixeur/i },
      { rayon: "cuiseurs", nom: /^(\d+ ?W )?mijoteuse/i },
      { rayon: "balances-cuisine", nom: /^balance de cuisine/i },
      { rayon: "hottes", nom: /^hotte/i },
      { rayon: "planches-repasser", nom: /^planche à repasser/i },
      // Soin et loisirs
      { rayon: "massage", cat: /^Santé et Beauté > Massage et Relaxation/, nom: /mass/i, exclut: /(table|lit|chaise) de massage|sauna|tente/i },
      { rayon: "pianos-numeriques", cat: /^Jeux et Jouets > Instruments de Musique/, nom: /^piano (numérique|électrique|digital)/i, exclut: /jouet|enfant|tapis/i },
    ],
  },
};
