// Classement par mots-clés dans le nom/URL du produit (les marchands n'exposent pas toujours la catégorie).
export const EXCLUDE = /(coque|cartouche|toner|brossette|ecran-de-projection|papier-photo|housse|etui|étui|support|socle|cable|câble|chargeur|adaptateur|protection|film|verre-trempe|sacoche|telecommande|télécommande|fixation|station-de-charge|manette-de-charge|skin|reconditionn|protege|protège|dragonne|joy-con|jeu-|-jeu|game-|carte-|abonnement|sac-|bracelet|embout|filtre|brosse|sacs|pied|meuble|barre-de-son|manette|shield|apple-tv|fire-tv|chromecast|google-tv-streamer|boitier|kit-|bras-|clamp|pastille|moule|pack-voiture|batterie|-case|-cover|detartrant|city-navigator|drivesmart|dezl|volant|sleeve|clavier|stylet|pencil|oreillette|thrustmaster|-ssd-|collector|bravia-theatre|marmitek|stadler|tv-speaker|triactive|performer|projector|projecteur|videoproj|tcl-[a-z]\d+-(24|27|32|34)[a-z]|tamron|objectif|macro-|p-a-g|cool-control|mousseur|sonos-port|house-of-marley|geforce|radeon|-gaming-wifi|-dock|rog-strix-gs-|aspire-(tc|xc|c\d)|tout-en-un|all-in-one|-lot-de-|kit$)/i;

export const CATEGORIES = [
  { slug: "consoles", one: "une console", name: "Consoles", match: /(playstation-5|ps5|xbox-series|nintendo-switch|switch-2|switch-oled|steam-deck|rog-ally|xbox-ally|legion-go)/i,
    minPrice: 150, bestMonths: [11, 12], why: "Les packs console + jeu sont les plus avantageux autour du Black Friday et avant Noël." },
  { slug: "televiseurs", one: "une TV", max: 160, name: "Téléviseurs", match: /(qled|oled|neo-qled|mini-led|\bqe\d{2}|\boled\d{2}|\bkd-\d{2}|\bxr-\d{2}|\bkq\d{2}|\bud\d{2}|téléviseur|televiseur|\btv\b|\d{2}pu[sh]\d|\d{2}oled|samsung-.*\b\d{2}(q|qn|s|u|du)\d{2}|bravia|(samsung|lg|philips|tcl|hisense|panasonic)-.*(led|4k|8k).*-202\d|the-frame|crystal-uhd|\bk-\d{2}|(tcl|hisense)-\d{2}|(tcl|hisense).*-\d{2}[a-z]\d)/i,
    minPrice: 120, bestMonths: [1, 3, 11], why: "Les nouveaux modèles sortent au printemps : les modèles de l'année précédente baissent fortement entre novembre et mars." },
  { slug: "smartphones", one: "un smartphone", max: 280, name: "Smartphones", match: /(iphone-\d|galaxy-s\d|galaxy-a\d|galaxy-z|pixel-\d|xiaomi-\d|redmi|oneplus|nothing-phone|smartphone)/i,
    minPrice: 120, bestMonths: [9, 11, 1], why: "La sortie du nouveau modèle (iPhone en septembre, Galaxy S en février) fait baisser la génération précédente." },
  { slug: "ordinateurs-portables", one: "un ordinateur portable", max: 170, name: "Ordinateurs portables", match: /(macbook|laptop|ordinateur-portable|chromebook|thinkpad|zenbook|vivobook|ideapad|pavilion|aspire|surface-laptop|rog-strix|rog-zephyrus|legion-\d|legion-pro)/i,
    minPrice: 250, bestMonths: [7, 8, 11], why: "Les promotions de la rentrée et le Black Friday sont les deux temps forts ; les MacBook baissent après une nouvelle génération." },
  { slug: "aspirateurs-robots", one: "un aspirateur robot", max: 100, name: "Aspirateurs robots", match: /(roborock|roomba|robot-aspirateur|aspirateur-robot|robot-laveur|deebot|dreame-l\d|dreame-x\d)/i,
    minPrice: 150, bestMonths: [3, 7, 11], why: "Marché très promotionnel : Prime Day (juillet) et Black Friday donnent souvent les plus bas prix." },
  { slug: "ecouteurs-casques", one: "des écouteurs ou un casque", max: 150, name: "Écouteurs & casques", match: /(airpods|sonos-ace|galaxy-buds|wf-1000|wh-1000|casque-gam|inzone|hyperx|quietcomfort|ecouteurs|écouteurs|casque-sans-fil|casque-audio|pixel-buds|soundcore|jabra)/i,
    minPrice: 40, bestMonths: [7, 11], why: "Les grandes marques font leurs plus fortes remises au Prime Day et au Black Friday." },
  { slug: "tablettes", one: "une tablette", max: 120, name: "Tablettes", match: /(ipad|galaxy-tab|tablette|xiaomi-pad|lenovo-tab)/i,
    minPrice: 120, bestMonths: [7, 8, 11], why: "La rentrée et le Black Friday concentrent les remises ; les iPad baissent après une nouvelle génération." },
  { slug: "montres-connectees", one: "une montre connectée", max: 210, name: "Montres connectées", match: /(apple-watch|galaxy-watch|pixel-watch|garmin-(fenix|forerunner|venu|epix|instinct|vivoactive|approach|lily)|fitbit|montre-connectee)/i,
    minPrice: 80, bestMonths: [9, 11], why: "Les générations précédentes baissent à l’automne, puis au Black Friday." },
  { slug: "ecrans", one: "un écran PC", max: 110, name: "Écrans PC", match: /(ultragear|odyssey|smart-monitor|philips-\d{2}[mbe]\d|evnia|(^|-)aoc-|zenscreen|rog-swift|rog-strix-(oled-)?(xg|pg)|proart-pa|msi-(mag|mpg|pro-mp)-|legion-pro-\d{2}[a-z]|samsung-g\d-g|moniteur|ecran-pc|predator-x)/i,
    minPrice: 90, bestMonths: [8, 11], why: "Rentrée et Black Friday sont les périodes les plus promotionnelles." },
  { slug: "appareils-photo", one: "un appareil photo", max: 100, name: "Appareils photo", match: /(appareil-photo|canon-eos|nikon-z|sony-a7|sony-alpha|fujifilm-x|gopro|dji-osmo)/i,
    minPrice: 150, bestMonths: [5, 11], why: "Remises différées des marques au printemps et à l’automne." },
  { slug: "machines-a-cafe", one: "une machine à café", max: 100, name: "Machines à café", match: /(delonghi-magnifica|delonghi-eletta|philips-ep|philips-lattego|jura-|sage-barista|machine-espresso|machine-a-expresso|nespresso-)/i,
    minPrice: 80, bestMonths: [11, 12], why: "Black Friday et fêtes de fin d’année." },
  { slug: "aspirateurs-balais", one: "un aspirateur balai", name: "Aspirateurs balais", match: /(dyson-v\d|dyson-gen|aspirateur-balai|bosch-unlimited|rowenta-x-force)/i,
    minPrice: 120, bestMonths: [7, 11], why: "Prime Day et Black Friday donnent souvent les plus fortes remises." },
  { slug: "friteuses-air", one: "un airfryer", name: "Friteuses à air", match: /(airfryer|air-fryer|friteuse-a-air|ninja-foodi)/i,
    minPrice: 50, bestMonths: [7, 11], why: "Prime Day et Black Friday donnent souvent les plus fortes remises." },
  { slug: "enceintes", one: "une enceinte", max: 100, name: "Enceintes", match: /(sonos-|enceinte|jbl-charge|jbl-flip|jbl-xtreme|marshall-emberton|bose-soundlink)/i,
    minPrice: 50, bestMonths: [7, 11], why: "Prime Day et Black Friday donnent souvent les plus fortes remises." },
  { slug: "barres-de-son", one: "une barre de son", name: "Barres de son", match: /(soundbar|barre-de-son|(^|-)hw-[qsb]\d|sonos-(beam|arc|ray)|(^|-)ht-(a|s|b)\d|bravia-theatre-bar)/i,
    minPrice: 90, bestMonths: [1, 11], why: "Les barres de son baissent avec les téléviseurs, autour du Black Friday et des soldes de janvier." },
  { slug: "imprimantes", one: "une imprimante", name: "Imprimantes", match: /(imprimante|ecotank|officejet|laserjet|deskjet|pixma|maxify|smart-tank)/i,
    minPrice: 50, bestMonths: [8, 11], why: "Rentrée et Black Friday sont les périodes les plus promotionnelles." },
  { slug: "projecteurs", one: "un projecteur", name: "Projecteurs", match: /(projecteur|beamer|xgimi|nebula-)/i,
    minPrice: 150, bestMonths: [7, 11], why: "Prime Day et Black Friday donnent souvent les plus fortes remises." },
  { slug: "brosses-a-dents", one: "une brosse à dents électrique", name: "Brosses à dents électriques", match: /^(?!.*(\d-pieces|flosser|jet-dentaire|hydropulseur)).*(oral-b|sonicare|brosse-a-dents)/i,
    minPrice: 40, bestMonths: [7, 11], why: "Prime Day et Black Friday donnent souvent les plus fortes remises." },
];

const norm = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
// « OLED » figure aussi dans le nom d'écrans, de PC et de consoles : les téléviseurs passent en dernier.
const ORDER = [...CATEGORIES].sort((a, b) => rank(a) - rank(b));
function rank(c) { return c.slug === "ecrans" || c.slug === "consoles" || c.slug === "barres-de-son" || c.slug === "projecteurs" ? 0 : c.slug === "televiseurs" ? 2 : 1; }
export function categorize(text, price) {
  const t = norm(text);
  // Le nom d'une Apple Watch cite son bracelet : ce n'est pas un bracelet vendu seul.
  const watch = /(^|-)apple-watch-(series|se|ultra)-/.test(t) && !/bracelet.*apple-watch-(series|se|ultra)/.test(t.split("produit-").pop());
  if (EXCLUDE.test(watch ? t.replace(/bracelet/g, "") : t)) return null;
  const c = ORDER.find((c) => c.match.test(t) && !(c.slug === "consoles" && /(^|-)(casque|headset|ecouteur|ssd|disque|collector|inzone|hyperx|micro|webcam|lunettes-xr$)/.test(t)));
  if (!c || (price != null && price < c.minPrice)) return null;
  return c.slug;
}
