// Nouveaux rayons alimentés par bol seulement (format : voir config/bol.mjs).
// Coffrets cadeaux : pas de boîte vide, de papier cadeau, d'échantillon, de copie « inspirée de », de calendrier de l'Avent ni d'article érotique ;
// parfum et beauté : pas de coffret pour enfant ni de jouet (le chocolat Kinder reste).
const COFFRET_PAS = /inspir|dupe|contretype|alternative (?:à|a|to)|\bsmells? like\b|geïnspireerd|[ée]chantillon|sample|testeur|tester|occasion|tweedehands|calendrier|advent|\bvide\b|\bleeg\b|\blege\b|empty|inpakpapier|papier cadeau|[ée]rotique|erotisch|vibrat(?:eur|or)|lingerie|pr[ée]servatif|condoom|lubrifi|glijmiddel/i;
const BEAUTE_PAS = new RegExp(`${COFFRET_PAS.source}|enfant|\\bkinder|\\bkids?\\b|jouet|speelgoed|maquillage pour (?:fille|enfant)|autoparfum|autogeur|\\bcar giftset`, "i");
export default {
  // bol : « Parfum femme » (bol.com/be/fr/l/parfum-femme/12429/), 8 000+ articles, et « Parfum homme » (bol.com/be/fr/l/parfum-homme/12432/), 8 335 articles :
  //   surtout des grandes marques (Lancôme, Dior, Paco Rabanne, Hugo Boss…), mais aussi des « inspiré de », brumes pour le corps, miniatures et coffrets.
  parfums: { cats: ["12429", "12432"], max: 100, exclut: /inspir|dupe|contretype|alternative (à|a|to)|similaire|type ?:|\bsmells? like\b|geïnspireerd|[ée]chantillon|sample|miniature|\bmini\b|format voyage|travel ?size|roll-?on|\b(1|2|5|7|8|10|15) ?ml\b|brume|mist|spray (pour le )?corps|body ?(spray|mist|lotion)|cheveux|hair|d[ée]odorant|\bdeo\b|bougie|kaars|parfum d'ambiance|diffuseur|huile|gel douche|coffret|gift ?set|\bset\b|\blot de\b|\d+ ?x ?\d+ ?ml|testeur|tester|occasion|tweedehands/i },
  // Coffrets cadeaux (décision du 9 décembre 2026). bol : « Parfum giftsets » (bol.com/nl/nl/l/parfum-giftsets/58193/), « Huidverzorging giftsets » (…/12723/),
  //   « Make-up giftsets » (…/34676/), « Haarverzorging giftsets » (…/12725/), « Chocoladecadeaus » (…/48578/), « Cadeaupakketten eten & drinken » (…/68879/), « Thee » (…/20616/).
  //   Peu par catégorie au début (145 fiches au plus le premier jour, sous le plafond de 150 créations par jour) ; à relever ensuite.
  "coffrets-parfum": { cats: ["58193"], max: 80, exclut: BEAUTE_PAS },
  "coffrets-beaute": { cats: ["12723", "34676", "12725"], max: 40, exclut: BEAUTE_PAS },
  // Seulement des coffrets ou assortiments (chocolat, pralines, thé) : pas d'alcool, de bon cadeau ni de forfait cinéma, de moule, de fontaine ni de machine ;
  // pas de Saint-Nicolas (fête passée le 6 décembre).
  "coffrets-gourmands": { cats: ["48578", "68879", "20616"], max: 30,
    exclut: new RegExp(`${COFFRET_PAS.source}|\\b(?:vin|wijn|bi[eè]re|bier|whisk(?:e)?y|gin|vodka|rhum|rum|champagne|cava|prosecco|liqueur|likeur|alcool|alcohol|porto|cognac|ap[ée]ro)\\b|carte[- ]cadeau|cadeaukaart|cadeaubon|ch[eè]que|pathé|bioscoop|paquet de film|forfait film|saint-nicolas|sinterklaas|\\bsint\\b|moule|chocoladevorm|fontaine|fontein|machine|^(?!.*(?:chocola|pralin|bonbon|truffe|truffel|coffret|gift|cadeau|geschenk|box|assortiment|collection|d[ée]gustation|proeverij))`, "i") },
  // bol : « Montre analogique » hommes (bol.com/be/fr/l/montre-analogique/75638/), 13 754 articles, « Montres analogique » femmes (bol.com/be/fr/l/montres-analogique/46926/), 11 099 articles,
  //   et « Montres digitales » (bol.com/be/fr/l/montres-digitales/47159/), 819 articles, surtout Casio et G-Shock. Les montres connectées (57717, 57705) et les montres hybrides sont laissées de côté.
  montres: { cats: ["75638", "46926", "47159"], max: 100, exclut: /connect[ée]e|smart ?watch|intelligente|hybride|\bgps\b|fitness|tracker|enfants?\b|kids|\bkinder|accutime|infirmi[eè]re|verpleeg|^\W*(bracelet|bandje|band|maillons?|bo[iî]te|coffret|[ée]crin|remontoir|piles?|batter|outil|kit)\b|remontoir|watch ?winder|horlogebox|kit de r[ée]paration|pile bouton|knoopcel|r[ée]plique|replica|occasion|tweedehands|seconde main/i },
  // bol : « Valises de voyage » (bol.com/be/fr/l/valises-de-voyage/24389/), 9 580 articles, « Bagage à main » (bol.com/be/fr/l/bagage-a-main/15544/), 6 752 articles,
  //   et « Ensembles de bagages » (bol.com/be/fr/l/ensembles-de-bagages/24390/). On écarte valises pour enfants, mallettes et étuis rigides, sacs à dos et accessoires de voyage.
  valises: { cats: ["24389", "15544", "24390"], max: 100, exclut: /enfants?\b|kids|\bkinder|little dutch|trunki|\bmallette|^\W*(petit |grand |grande )?[ée]tui|sac à dos|rugzak|backpack|^\W*(cadenas|serrure|balance|p[èe]se|sangle|[ée]tiquette|organi[sz]er|organisateur|housse|hoes|cubes?)\b|housse (de|pour) (protection )?(de |pour )?valise|kofferhoes|balance (à|de|pour) bagages?|p[èe]se-bagages?|bagageweger|packing cubes?|cubes? de rangement|organisateur de valise|sangle de valise|occasion|tweedehands|seconde main/i },
};
