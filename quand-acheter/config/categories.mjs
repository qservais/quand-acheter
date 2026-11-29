// Classement par mots-clés dans le nom/URL du produit (les marchands n'exposent pas toujours la catégorie).
export const EXCLUDE = /(coque|housse|etui|étui|support|socle|cable|câble|chargeur|adaptateur|protection|film|verre-trempe|sacoche|telecommande|télécommande|fixation|station-de-charge|manette-de-charge|skin|reconditionn|protege|protège|dragonne|joy-con|jeu-|-jeu|game-|carte-|abonnement|sac-|bracelet|embout|filtre|brosse|sacs|pied|meuble|barre-de-son|manette|shield|apple-tv|fire-tv|chromecast|google-tv-streamer|boitier)/i;

export const CATEGORIES = [
  { slug: "consoles", name: "Consoles", match: /(playstation-5|ps5|xbox-series|nintendo-switch|switch-2|switch-oled|steam-deck|rog-ally|xbox-ally|legion-go)/i,
    minPrice: 150, bestMonths: [11, 12], why: "Les packs console + jeu sont les plus avantageux autour du Black Friday et avant Noël." },
  { slug: "televiseurs", name: "Téléviseurs", match: /(qled|oled|neo-qled|mini-led|\bqe\d{2}|\boled\d{2}|\bkd-\d{2}|\bxr-\d{2}|\bkq\d{2}|\bud\d{2}|téléviseur|televiseur|\btv\b|-tv-|\d{2}pu[sh]\d|\d{2}oled)/i,
    minPrice: 200, bestMonths: [1, 3, 11], why: "Les nouveaux modèles sortent au printemps : les modèles de l'année précédente baissent fortement entre novembre et mars." },
  { slug: "smartphones", name: "Smartphones", match: /(iphone-\d|galaxy-s\d|galaxy-a\d|galaxy-z|pixel-\d|xiaomi-\d|redmi|oneplus|nothing-phone|smartphone)/i,
    minPrice: 120, bestMonths: [9, 11, 1], why: "La sortie du nouveau modèle (iPhone en septembre, Galaxy S en février) fait baisser la génération précédente." },
  { slug: "ordinateurs-portables", name: "Ordinateurs portables", match: /(macbook|laptop|ordinateur-portable|chromebook|thinkpad|zenbook|vivobook|ideapad|pavilion|aspire|surface-laptop|rog-strix|rog-zephyrus|legion-\d|legion-pro)/i,
    minPrice: 250, bestMonths: [7, 8, 11], why: "Les promotions de la rentrée et le Black Friday sont les deux temps forts ; les MacBook baissent après une nouvelle génération." },
  { slug: "aspirateurs-robots", name: "Aspirateurs robots", match: /(roborock|roomba|robot-aspirateur|aspirateur-robot|robot-laveur|deebot|dreame-l\d|dreame-x\d)/i,
    minPrice: 150, bestMonths: [3, 7, 11], why: "Marché très promotionnel : Prime Day (juillet) et Black Friday donnent souvent les plus bas prix." },
  { slug: "ecouteurs-casques", name: "Écouteurs & casques", match: /(airpods|galaxy-buds|wf-1000|wh-1000|quietcomfort|ecouteurs|écouteurs|casque-sans-fil|casque-audio|pixel-buds|soundcore|jabra)/i,
    minPrice: 40, bestMonths: [7, 11], why: "Les grandes marques font leurs plus fortes remises au Prime Day et au Black Friday." },
];

const norm = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
export function categorize(text, price) {
  const t = norm(text);
  if (EXCLUDE.test(t)) return null;
  const c = CATEGORIES.find((c) => c.match.test(t));
  if (!c || (price != null && price < c.minPrice)) return null;
  return c.slug;
}
