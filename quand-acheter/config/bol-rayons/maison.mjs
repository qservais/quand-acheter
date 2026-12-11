// Rayons « Maison et cuisine » alimentés par bol (format : voir config/bol.mjs).
// scripts/bol.mjs n'écarte plus les accessoires en général : chaque « exclut » s'en charge.
// ACC : pièces et accessoires, commun à tous les rayons d'appareils. Les titres bol sont longs et citent souvent « accessoires inclus » :
// on ne regarde que le début du titre (avant le premier tiret), là où un accessoire dit ce qu'il est.
const ACC = String.raw`^(set |lot |kit |pack )?(d'|de \d+ )?(accessoires?|pièces?)\b|pièces? de rechange|^[^–|-]*\bde rechange\b|^[^–|-]*\b(compatibles?|adaptée?s?) (avec|pour|à|aux) (les )?(modèles?|appareils?|aspirateurs?|machines?|robots?|cafetières?|airfryers?|friteuses?|ninja|dyson|roborock|dreame|kärcher|miele|thermomix|kitchenaid|nespresso|dolce gusto|sodastream|brita)`;
import { PATISSIER } from "../categories.mjs";
const ex = (s) => new RegExp(s ? `${ACC}|${s}` : ACC, "i");
const DEHORS = "d'extérieur|foyer extérieur|chauffage extérieur|terrasse|outdoor|plein air|jardin|camping|lounge|parasol|portable|^pelle";

export default {
  // bol : « Machines à expresso » (bol.com/be/fr/l/machines-a-expresso/10799/) et « Machines Nespresso » (bol.com/be/fr/l/machines-nespresso/63871/).
  // et « Machines NESCAFÉ Dolce Gusto » (63872), très demandées en cadeau.
  "machines-a-cafe": { cats: ["10799", "63871", "63872"], max: 160, exclut: ex("détartr|cartouche filtrante|filtre à eau|capsules? réutilisables?|porte-capsules|réservoir d'eau pour|mousseur à lait seul") },
  // bol : « Friteuses à air chaud » (bol.com/be/fr/l/friteuses-a-air-chaud/18336/).
  "friteuses-air": { cats: ["18336"], max: 200, exclut: ex("papier|moules?\\b|liners?|grille pour|panier de rechange|tapis de protection") },
  // bol : « Robots de cuisine » (bol.com/be/fr/l/robots-de-cuisine/10815/). Hachoirs et râpes vont aux mixeurs.
  // bol : « Robots culinaires pour mélanger » (bol.com/be/fr/l/robots-culinaires-pour-melanger/64561/) : robots pâtissiers sur socle.
  "robots-patissiers": { cats: ["64561"], max: 200, exclut: ex("\\bhachoir\\b|laminoir|\\brâpe\\b|trancheuse|machine à pâtes|couvre-bol|\\b5ksm[a-z]|\\bmuz|\\bka[hx]\\d|\\bpour (les )?robots? p[âa]tissiers?\\b|^(set de \\d+ )?(bols?|fouet|crochet|batteur plat|housse|couvercle|lame|joint|kit|set d'accessoires)\\b|^[^–|-]*\\bpour (robots? )?(kitchenaid|kenwood|bosch|smeg)\\b") },
  // « Robots de cuisine » (10815) sans les robots pâtissiers, qui ont leur rayon (PATISSIER, config/categories.mjs).
  "robots-cuisine": { cats: ["10815"], max: 160, exclut: new RegExp(`${PATISSIER.source}|${ex("\\bhachoir\\b|\\brâpe\\b|coupe-légumes|^(bol|fouet|crochet|batteur|housse|couvercle|lame|joint)\\b").source}`, "i") },
  // bol : « Blenders » (bol.com/be/fr/l/blenders/10813/), blenders, smoothie makers et blenders chauffants.
  blenders: { cats: ["10813"], max: 80, exclut: ex("^(gobelets?|bol|lames?|couvercle|joint|bouteille)\\b") },
  // bol : « Robots aspirateurs » (bol.com/be/fr/l/robots-aspirateurs/18253/).
  "aspirateurs-robots": { cats: ["18253"], max: 200, exclut: ex("^(kit|set|lot|pack) (de|d')|^(filtres?|brosses?|sacs?|serpillières?|lingettes|mops?|tampons?)\\b") },
  // bol : « Aspirateurs-balais » (bol.com/be/fr/l/aspirateurs-balais/18254/). Les balais laveurs vont aux nettoyeurs de sol.
  "aspirateurs-balais": { cats: ["18254"], max: 300, exclut: ex("nettoyeur de sol|aspirateur de sol|serpill|humide et sec|sec et humide|wet ?& ?dry|lave et|^(batterie|support|station|filtre|brosse)\\b") },
  // bol : « Aspirateurs traditionnels » (bol.com/be/fr/l/aspirateurs-traditionnels/28472/), avec et sans sac. Les eau et poussière vont à leur rayon.
  "aspirateurs-traineaux": { cats: ["28472"], max: 100, exclut: ex("eau et poussière|sec ?[&/-]? ?humide|humide ?[&/-]? ?sec|\\bwd ?\\d|chantier|^(sacs?|filtres?|brosses?|tuyau|buse)\\b") },
  // bol : « Nettoyeur de sol » (bol.com/be/fr/l/nettoyeur-de-sol/36088/), balais laveurs aspirants et serpillières électriques.
  "nettoyeurs-sol": { cats: ["36088"], max: 100, exclut: ex("^(rouleaux?|brosses?|filtres?|solution|nettoyant|détergent|serpillières? de rechange|lingettes|tampons?)\\b") },
  // bol : « Centrales vapeur » (bol.com/be/fr/l/centrales-vapeur/18265/) et « Fers à repasser et défroisseurs » (bol.com/be/fr/l/fers-a-repasser-a-vapeur/28482/), sans les défroisseurs.
  "centrales-vapeur": { cats: ["18265", "28482"], max: 60, exclut: ex("^(?!.*(centrale|générateur de vapeur|fer à repasser)).*(défroisseur|steamer)|cuiseur|aspirateur|housse|planche|détartr|cartouche|semelle de protection|steamone") },
  // bol : « Climatiseurs » (bol.com/be/fr/l/climatiseurs/10760/) et « Ventilateurs » (bol.com/be/fr/l/ventilateurs/10765/).
  // Les ventilateurs mélangent purificateurs Dyson, aérateurs de salle de bains et ventilateurs de plafond : écartés.
  climatiseurs: { cats: ["10760", "10765"], max: 100, exclut: ex("purificateur|salle de bains?|plafond|usb|extracteur|appareil de chauffage|rafraîchisseur|kit de nettoyage|calfeutr|^(kit|housse|tuyau|joint|filtre|télécommande)\\b") },
  // bol : « Déshumidificateurs » (bol.com/be/fr/l/deshumidificateurs/11181/).
  deshumidificateurs: { cats: ["11181"], max: 100, exclut: ex("^(?!.*déshumidif).*purificateur|^(absorbeur|recharge|granulés|sachets?|tablettes)\\b|^(filtre|tuyau)\\b") },
  // bol : « Purificateurs d'air » (bol.com/be/fr/l/purificateurs-d-air/11182/).
  "purificateurs-air": { cats: ["11182"], max: 100, exclut: ex("^filtres?\\b|filtres? (de rechange|hepa pour|pour)") },
  // bol : « Humidificateurs » (bol.com/be/fr/l/humidificateurs/11180/).
  humidificateurs: { cats: ["11180"], max: 100, exclut: ex("déshumidif|^filtres?\\b|filtres? (de rechange|pour)|cartouche|huiles? essentielles?") },
  // bol : « Bouilloires » (bol.com/be/fr/l/bouilloires-electriques/10803/), bouilloires et distributeurs d'eau chaude.
  bouilloires: { cats: ["10803"], max: 80, exclut: ex("^détartr|détartrant|^filtres?\\b") },
  // bol : « Grille-pain » (bol.com/be/fr/l/grille-pain/18352/).
  "grille-pain": { cats: ["18352"], max: 80, exclut: ex("^(pinces?|housse|support)\\b") },
  // bol : « Appareils à raclette » (bol.com/be/fr/l/appareils-a-raclette/10792/), « Grill et plancha » (bol.com/be/fr/l/grills-et-planchas/10793/)
  // et « Grils de contact » (bol.com/be/fr/l/grils-de-contact/10772/). Gaufriers et appareils à croque-monsieur vont à leur rayon.
  grills: { cats: ["10792", "10793", "10772"], max: 50, exclut: ex("gaufr|^(set de |lot de )?\\d*\\s*(poêlons?|spatules?|housse|pierre|plaques? (de rechange|pour))\\b") },
  // bol : « Machines à glace » (bol.com/be/fr/l/machines-a-glace/10784/). Machines à glaçons, slush et plaques à glace roulée écartées.
  sorbetieres: { cats: ["10784"], max: 100, exclut: ex("^récipient|^(pots?|gobelets?|bol|cuve|pelle|moule)\\b|glaçons|slushi|rouleaux|rolled") },
  // bol : « Machines à soda » (bol.com/be/fr/l/machines-a-soda/18327/). Bouteilles, carafes, cylindres de CO2 et sirops écartés.
  "machines-eau-petillante": { cats: ["18327"], max: 100, exclut: ex("^(?!.*(machine|appareil|maker|carbonator|distributeur|starter kit|terra|duo|\\bart\\b|gaia|ensō|megapack)).*(bouteilles?|carafes?|cylindre|co2|location|tablettes|sirop|concentré)") },
  // bol : « Cafetières à filtre » (bol.com/be/fr/l/cafetieres-a-filtre/10801/).
  cafetieres: { cats: ["10801"], max: 100, exclut: ex("^(filtres?|verseuse|carafe|détartrant)\\b|portable") },
  // bol : « Radiateurs électriques » (bol.com/be/fr/l/radiateurs-electriques/34369/), convecteurs, bains d'huile, soufflants, panneaux.
  chauffages: { cats: ["34369"], max: 60, exclut: ex("^(thermostat|support|pieds?|housse|prise)\\b") },
  // bol : « Nettoyeurs à vapeur » (bol.com/be/fr/l/nettoyeurs-vapeur/10763/). Shampouineuses et détacheurs de tapis écartés.
  "nettoyeurs-vapeur": { cats: ["10763"], max: 100, exclut: ex("^(?!.*(nettoyeur (à )?vapeur|steam ?cleaner|stoomreiniger)).*(tapis|tapijt|vlekken|shampouineuse|taches)|opzetstukken|^(lingettes?|chiffons?|bonnettes?|patins?|serpillières?|brosses?|buses?|set|kit|lot)\\b") },
  // bol : « Aspirateurs à main » (bol.com/be/fr/l/aspirateurs-a-main/10761/), y compris aspirateurs de voiture.
  "aspirateurs-main": { cats: ["10761"], max: 100, exclut: ex("^(filtres?|brosses?|batterie|chargeur|support|station|embouts?)\\b") },
  // bol : « Mixeurs plongeants » (bol.com/be/fr/l/mixeurs-plongeants/10817/).
  mixeurs: { cats: ["10817"], max: 80, exclut: ex("^(pied|fouet|bol|hachoir|lame|support|gobelet)\\b") },
  // bol : « Machines à pain » (bol.com/be/fr/l/machines-a-pain/10778/).
  "machines-a-pain": { cats: ["10778"], max: 100, exclut: ex("^(cuve|pales?|crochet|moule|mélange|préparation|farine)\\b") },
  // bol : « Multicuiseurs » (bol.com/be/fr/l/multicuiseurs/18339/), « Cuiseurs vapeur » (bol.com/be/fr/l/cuiseurs-vapeur/10807/)
  // et « Cuiseurs à riz » (bol.com/be/fr/l/cuiseurs-a-riz/10806/). Paniers, inserts et cuit-vapeur non électriques écartés.
  cuiseurs: { cats: ["18339", "10807", "10806"], max: 60, exclut: ex("ensemble de (cuisson|grilles)|^insert|micro-ondes|lunchbox|chauffe-repas|grilles? pour|tube vapeur|^(panier|cuve|bol|joint|couvercle|anneau)\\b") },
  // bol : « Crêpières » (bol.com/be/fr/l/crepieres/18369/), « Gaufriers » (bol.com/be/fr/l/gaufriers/10776/)
  // et « Appareils à croque-monsieur » (bol.com/be/fr/l/appareils-a-croque-monsieur/18353/). Les grils de contact purs vont aux grills.
  "crepieres-gaufriers": { cats: ["18369", "10776", "18353"], max: 60, exclut: ex("optigrill|gril à contact intelligent|supergrill|barbecue|tous feux|induction|^(plaques?|spatule|râteau|répartiteur|louche)\\b") },
  // bol : « Trancheuses » (bol.com/be/fr/l/trancheuses/10816/). Trancheuses manuelles, râpes et coupe-légumes écartés.
  trancheuses: { cats: ["10816"], max: 100, exclut: ex("\\bmanuel(le)?\\b|coupe-légumes|coupe-mousse|guide de coupe|scie|cutter tout usage|^lames?\\b") },
  // bol : « Balances de cuisine » (bol.com/be/fr/l/balances-de-cuisine/11827/).
  "balances-cuisine": { cats: ["11827"], max: 100, exclut: ex("^(piles?|housse)\\b") },
  // bol : « Machines à coudre » (bol.com/be/fr/l/machines-a-coudre/11177/).
  "machines-a-coudre": { cats: ["11177"], max: 100, exclut: ex("pour machines? à coudre|^(set |lot |kit )?(\\d+ )?(aiguilles?|pieds?-? de biche|canettes?|fils?|bobines?|housse|pédale|table|coffret)\\b") },
  // bol : « Planches à repasser » (bol.com/be/fr/l/planches-a-repasser/12042/).
  "planches-repasser": { cats: ["12042"], max: 100, exclut: ex("^(housse|support|repose|système d'accrochage|plateau)|housses? (de|pour) (planche|table)") },
  // bol : « Couvertures électriques » (bol.com/be/fr/l/couvertures-electriques/14204/), dessus et sous-couvertures chauffantes.
  "couvertures-chauffantes": { cats: ["14204"], max: 100, exclut: ex("^(câble|commande|télécommande|contrôleur)\\b|unité de commande") },
  // bol : « Poêle à pellets » (bol.com/be/fr/l/poele-a-pellets/27986/) et « Poêles à bois » (bol.com/be/fr/l/poeles-a-bois/27987/).
  // Beaucoup de chauffages de terrasse à granulés et de poêles de camping : écartés, seuls restent les poêles d'intérieur.
  poeles: { cats: ["27986", "27987"], max: 60, exclut: ex(`${DEHORS}|^(sac|granulés|tuyau|conduit|kit|panier|ventilateur|thermomètre|gants?|serviteur|grille|vitre|joint|plaque|pare-feu|écran|coude|manchon|chapeau)\\b`) },
  // bol : « Sacs d'aspirateur » (bol.com/be/fr/l/sacs-d-aspirateur/18256/). Consommable : les sacs sont le produit, pas d'ACC.
  "sacs-aspirateur": { cats: ["18256"], max: 60, exclut: /^(filtres?|brosses?|tuyau|buse)\b/i },
  // bol : « Filtres à eau » (bol.com/be/fr/l/filtres-a-eau/73791/), surtout des cartouches de carafe. Pailles de survie et filtres de gourde écartés.
  "filtres-a-eau": { cats: ["73791"], max: 80, exclut: /survie|urgence|paille|lifestraw|randonnée|camping|bouchon|attrape-cheveux|charbon|bouteille|gourde|douche|piscine|aquarium|réfrigérateur|frigo|machine à café/i },
  // bol : « Presse-agrumes » (bol.com/be/fr/l/presse-agrumes/10783/), sans les presse-citrons manuels.
  "presse-agrumes": { cats: ["10783"], max: 100, exclut: ex("\\bmanuel\\b|horeca|^(?!.*électrique).*presse-citron|^(cône|tamis)\\b") },
  // bol : « Aspirateurs tout usage » (bol.com/be/fr/l/aspirateurs-tout-usage/18255/), aspirateurs eau et poussière (Kärcher WD, Einhell…).
  "aspirateurs-eau": { cats: ["18255"], max: 100, exclut: ex("shower|aromathérapie|puzzi|\\bse \\d|spray extraction|injecteur|balai|^(sacs?|filtres?|tuyau|buse|cartouche|kit|set)\\b") },
  // bol : « Matériel de nettoyage de vitres » (bol.com/be/fr/l/materiel-de-nettoyage-de-vitres/72986/), surtout laveurs électriques et robots.
  "lave-vitres": { cats: ["72986"], max: 100, exclut: ex("magnétique|^raclette(?!.*électrique)|mouilleur|perche|seau|^(lingettes?|chiffons?|pads?|tampons?|kit|set|flacon|microfibres?)\\b") },
};
