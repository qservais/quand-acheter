// Rayons « Soin, animaux, bricolage et jardin, meubles » alimentés par bol (format : voir config/bol.mjs).
// Le collecteur n'écarte plus les accessoires : chaque « exclut » ci-dessous s'en charge
// (souvent par un mot en tête de titre, pour ne pas écarter les machines vendues « avec » l'accessoire).
export default {
  // ——— Soin ———
  // bol : « Brosses à dents électriques » (bol.com/be/fr/l/brosses-a-dents-electriques/10826/). Têtes de rechange : catégorie à part (50332).
  "brosses-a-dents": { cats: ["10826"], max: 200, exclut: /^(?!.*brosse à dents (électrique|sonique)).*(t[êe]tes?|brossettes?)|^(chargeurs?|supports?|étuis?)[\s,]|dentifrice|fil dentaire|jet dentaire/i },
  // bol : « Rasoirs électriques pour hommes » (bol.com/be/fr/l/rasoirs-electriques-pour-hommes/10836/) et « Tondeuses barbe » (bol.com/be/fr/l/tondeuses-barbe/10824/)
  rasoirs: { cats: ["10836", "10824"], max: 100, exclut: /^(?!.*(rasoir|tondeuse)).*(t[êe]tes?|grilles?|lames?) de rasage|de rechange|de remplacement|^(t[êe]tes?|grilles?|lames?|cassettes?|sabots?|cartouches?|chargeurs?)[\s,]|huile|liquide de nettoyage|cartouches? de nettoyage|mousse à raser|gel de rasage|baume/i },
  // bol : « Sèche-cheveux » (bol.com/be/fr/l/seche-cheveux/10829/) et « Brosses sèche-cheveux » (bol.com/be/fr/l/brosses-seche-cheveux/20966/)
  "seche-cheveux": { cats: ["10829", "20966"], max: 80, exclut: /^(diffuseurs?|concentrateurs?|embouts?|buses?|supports?|filtres?|accessoires?)[\s,]|support mural|de rechange/i },
  // bol : « Épilateurs » (bol.com/be/fr/l/epilateurs/10827/) et « Épilation IPL » (bol.com/be/fr/l/epilation-ipl/10834/)
  epilateurs: { cats: ["10827", "10834"], max: 100, exclut: /de rechange|de remplacement|^(t[êe]tes?|disques?|cartouches?|lampes?|accessoires?|chargeurs?|adaptateurs?|lunettes)[\s,]/i },
  // bol : « Pèse-personnes » (bol.com/be/fr/l/pese-personnes/10839/)
  "pese-personnes": { cats: ["10839"], max: 200, exclut: /p[èe]se[- ]b[ée]b[ée]|^(piles?|tapis|housses?)[\s,]/i },
  // bol : « Appareils anti-rides » (bol.com/be/fr/l/appareils-anti-rides/21027/) : surtout des masques LED, mêlés de microcourant et dermapens.
  "masques-led": { cats: ["21027"], max: 100, exclut: /dermapen|micro-?needling|aiguilles?|cartouches?|^(s[ée]rums?|gels?|cr[èe]mes?|t[êe]tes?|embouts?|lunettes)[\s,]|de rechange/i },
  // bol : « Appareils de massage » (bol.com/be/fr/l/appareils-de-massage/12615/) : surtout des pistolets de massage.
  massage: { cats: ["12615"], max: 200, exclut: /^(t[êe]tes?|embouts?|housses?|sacoches?|étuis?|batteries?|chargeurs?)[\s,]|de rechange|huile de massage/i },
  // bol : « Tensiomètres » (bol.com/be/fr/l/tensiometres/20978/) et « Thermomètres » (bol.com/be/fr/l/thermometres/10837/). Adaptateurs à part (43975).
  tensiometres: { cats: ["20978", "10837"], max: 100, exclut: /^(brassards?|adaptateurs?|embouts?|capuchons?|piles?|housses?|étuis?)[\s,]|capuchons? de protection|bandelettes?|de rechange|viande|cuisson|\bfour\b|aquarium/i },
  // bol : « Brosses nettoyantes visage » (bol.com/be/fr/l/brosses-nettoyantes-visage/21014/) et « Vapeur pour le visage » (bol.com/be/fr/l/vapeur-pour-le-visage/21021/)
  "soin-visage": { cats: ["21014", "21021"], max: 200, exclut: /de rechange|de remplacement|^(t[êe]tes?|brossettes?|embouts?|recharges?|s[ée]rums?|gels?|cr[èe]mes?)[\s,]/i },

  // ——— Animaux ———
  // bol : « Croquettes » chat (bol.com/be/fr/l/croquettes/12838/). Garde seulement les titres qui portent un poids en kg (prix au kilo).
  "croquettes-chat": { cats: ["12838"], max: 100, exclut: /^(?!.*\d ?kg)|friandises?|snacks?/i },
  // bol : « Croquettes » chien (bol.com/be/fr/l/croquettes/12751/). Même règle du poids en kg.
  "croquettes-chien": { cats: ["12751"], max: 100, exclut: /^(?!.*\d ?kg)|friandises?|snacks?/i },
  // bol : « Nourriture humide » chat (bol.com/be/fr/l/nourriture-humide/12837/). Titres en « 12 x 85 g » : garde ceux qui portent un poids.
  "patees-chat": { cats: ["12837"], max: 100, exclut: /^(?!.*\d ?(g|gr|grammes|kg)\b)|friandises?|snacks?/i },
  // bol : « Litière pour chat » (bol.com/be/fr/l/litiere-pour-chat/12871/). Garde les titres qui portent un poids ou un volume (prix au kilo ou au litre).
  "litieres-chat": { cats: ["12871"], max: 60, exclut: /^(?!.*\d ?(kg|l|litres?)\b)|tapis|d[ée]sodorisant|pelle|sacs? pour (bac|litière)/i },
  // bol : « Bacs à litière » (bol.com/be/fr/l/bacs-a-litiere/12870/)
  "bacs-litiere": { cats: ["12870"], max: 100, min: 15, exclut: /^(tapis|pelles?|sacs?|sachets?|filtres?|recharges?|couvercles?|rouleaux?)[\s,]|sacs? pour (bac|litière)|de rechange|recharges?/i },
  // bol : « Fontaines à eau » (bol.com/be/fr/l/fontaines-a-eau/12844/) et « Distributeurs de nourriture » (bol.com/be/fr/l/distributeurs-de-nourriture/12841/)
  // exclut : filtres/pompes vendus seuls (le mot « fontaine » ou « distributeur » ne vient pas avant).
  "fontaines-distributeurs": { cats: ["12844", "12841"], max: 100, exclut: /^(?!.*(fontaine|distributeur).*(filtre|pompe|cartouche)).*(filtres?|cartouches?|pompes?)\b|^(tapis|bols?|gamelles?|éponges?)[\s,]/i },
  // bol : « Poteaux griffoirs » (bol.com/be/fr/l/poteaux-griffoirs/24788/) : arbres à chat et quelques griffoirs en carton.
  "arbres-chat": { cats: ["24788"], max: 100, exclut: /carton|de rechange|^(cordes?|rouleaux?|recharges?|sisal)[\s,]/i },
  // bol : « Paniers et Coussins » chien (bol.com/be/fr/l/paniers-et-coussins/12815/) et « Paniers pour chats » (bol.com/be/fr/l/paniers-pour-chats/12876/)
  "couchages-animaux": { cats: ["12815", "12876"], max: 80, exclut: /^(housses?|couvertures?|plaids?|tapis)[\s,]|housse de rechange/i },
  // bol : « Cages de transport » (bol.com/be/fr/l/cages-de-transport/25567/) et « Sacs de transport » (bol.com/be/fr/l/sacs-de-transport/12824/)
  "transport-animaux": { cats: ["25567", "12824"], max: 80, exclut: /^(tapis|coussins?|housses?|roues?)[\s,]|ceinture de sécurité|harnais|laisse/i },

  // ——— Bricolage et jardin ———
  // bol : « Perceuses sans fil » (bol.com/be/fr/l/perceuses-sans-fil/21178/) et « Visseuses » (bol.com/be/fr/l/visseuses/13169/)
  "perceuses-visseuses": { cats: ["21178", "13169"], max: 100, exclut: /^(forets?|m[èe]ches?|embouts?|batteries?|chargeurs?|mandrins?)[\s,]|(jeu|set|coffret|assortiment) (de |d')(forets|m[èe]ches|embouts)/i },
  // bol : « Scies circulaires » (bol.com/be/fr/l/scies-circulaires/22674/) et « Ponceuses » (bol.com/be/fr/l/ponceuses/13176/)
  "scies-ponceuses": { cats: ["22674", "13176"], max: 100, exclut: /^(lames?|disques?|abrasifs?|papiers?|patins?|feuilles?|rails?|guides?|sacs?)[\s,]|(jeu|set|lot|assortiment|pack) de (\d+ )?(lames|disques|feuilles|papiers|abrasifs)/i },
  // bol : « Tondeuses à gazon » (bol.com/be/fr/l/tondeuses-a-gazon/13093/) et « Faucheuses robotiques » (bol.com/be/fr/l/faucheuses-robotiques/21187/)
  "tondeuses-gazon": { cats: ["13093", "21187"], max: 100, exclut: /de rechange|^(lames?|couteaux|bacs?|sacs?|garages?|abris?|câbles?|fils?|roues?|batteries?|chargeurs?)[\s,]|garage pour|fil (périmétrique|de délimitation)/i },
  // bol : « Taille-haies » (bol.com/be/fr/l/taille-haies/13083/) et « Scies à chaîne » (bol.com/be/fr/l/scies-a-chaine/13100/)
  "outils-jardin": { cats: ["13083", "13100"], max: 100, exclut: /huile|de rechange|guide-cha[îi]ne|^(cha[îi]nes?|guides?|lames?|batteries?|chargeurs?|limes?|affûteurs?)[\s,]/i },
  // bol : « Nettoyeurs haute pression » (bol.com/be/fr/l/nettoyeurs-haute-pression/13192/). Pièces à part (76540).
  "nettoyeurs-haute-pression": { cats: ["13192"], max: 200, exclut: /de rechange|^(lances?|buses?|tuyaux?|flexibles?|brosses?|rallonges?|pistolets?|d[ée]tergents?|nettoyants?|accessoires?)[\s,]|rallonge de flexible/i },
  // bol : « Compresseurs » (bol.com/be/fr/l/compresseurs/34395/). Accessoires à part (33757).
  compresseurs: { cats: ["34395"], max: 200, exclut: /pompe à vide|^(tuyaux?|flexibles?|pistolets?|raccords?|soufflettes?|filtres?|enrouleurs?)[\s,]/i },
  // bol : « Échelles » (bol.com/be/fr/l/echelles/24131/) et « Escabeaux » (bol.com/be/fr/l/escabeaux/24132/)
  echelles: { cats: ["24131", "24132"], max: 100, exclut: /grenier|escaliers? escamotable|trappe|^(stabilisateurs?|pieds?|patins?|crochets?|supports?|sacs?)[\s,]/i },
  // bol : « Piscines à monter » (bol.com/be/fr/l/piscines-a-monter/35146/), sous « Piscines » (20081) qui mêle les accessoires.
  piscines: { cats: ["35146"], max: 100, exclut: /^(b[âa]ches?|filtres?|cartouches?|pompes?|tapis|échelles?|skimmers?|chauffages?|couvertures?|liners?|chlore|robots?|coussins?)[\s,]|cartouches? filtrantes?|liner de rechange/i },
  // bol : « Barbecue à charbon » (bol.com/be/fr/l/barbecue-a-charbon/21792/) et « Barbecues à gaz » (bol.com/be/fr/l/barbecues-a-gaz/21790/). Accessoires à part (12710).
  barbecues: { cats: ["21792", "21790"], max: 100, exclut: /^(housses?|grilles?|plaques?|briquettes|charbon|allume|pierres?|brosses?|tournebroches?|thermomètres?|ustensiles?|pinces?)[\s,]|housse (de protection )?pour|briquettes/i },

  // ——— Meubles ———
  // bol : « Garde-robes » (bol.com/be/fr/l/garde-robes/14083/), plus précis que « Armoires » (14080) qui mêle commodes et bibliothèques.
  "armoires-dressings": { cats: ["14083"], max: 100, exclut: /^(tringles?|cintres?|housses?|poignées?|charnières?|portes?)[\s,]|housse (à|de) vêtements/i },
  // bol : « Canapés » (bol.com/be/fr/l/canapes/14037/)
  canapes: { cats: ["14037"], max: 100, exclut: /^(housses?|coussins?|plaids?|pieds?|jetés?)[\s,]|housse (de|pour) canap|coussins? de (canapé|dossier)/i },
  // bol : « Matelas simples » (bol.com/be/fr/l/matelas-simples/35816/) et « Matelas doubles » (bol.com/be/fr/l/matelas-doubles/35817/). « Matelas » (14189) contient les surmatelas.
  matelas: { cats: ["35816", "35817"], max: 100, exclut: /sur-?matelas|topper|prot[èe]ge|dessus de matelas|al[èe]se|housse (de|pour) matelas|gonflable|pneumatique|camping|à langer|berceau|lit bébé|^(housses?|oreillers?|sommiers?)[\s,]/i },
  // bol : « Lits simples » (bol.com/be/fr/l/lits-simples/25181/) et « Lits doubles » (bol.com/be/fr/l/lits-doubles/25182/). « Lits » (14105) contient des tables de lit pour ordinateur.
  lits: { cats: ["25181", "25182"], max: 100, exclut: /table de lit|table pour ordinateur|support pour ordinateur|tables? de chevet|tente de lit|^(sommiers?|matelas|lattes?|tête de lit|pieds?|draps?|housses?|protège)[\s,]/i },
  // bol : « Bureaux » (bol.com/be/fr/l/bureaux/14247/) et « Chaises de bureau » (bol.com/be/fr/l/chaises-de-bureau/14252/)
  bureaux: { cats: ["14247", "14252"], max: 100, exclut: /tables? de chevet|vérins?|^(tapis|roulettes?|accoudoirs?|housses?|coussins?|repose-?pieds|pieds?|cadres?|plateaux?)[\s,]|tapis (de sol|protège-sol|de chaise)|roulettes? (de rechange|pour chaise)/i },
};
