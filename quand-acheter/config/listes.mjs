// Vanden Borre : ses pages de rayon publient nom, EAN, prix et stock (JSON-LD). robots.txt les autorise ; une lecture par jour.
// [chemin, rayon, crée des fiches ?] : dans les rayons déjà suivis chez Coolblue on compare seulement ; ailleurs on suit tout.
const S = (cat, ...paths) => paths.map((p) => [p, cat, true]), C = (...paths) => paths.map((p) => [p, null, false]);
export const ORIGINE = "https://www.vandenborre.be";
export const LISTES = [
  ...S("lave-linge", "lave-linge-seche-linge/lave-linge", "lave-linge-seche-linge/lave-linge-top"),
  ...S("seche-linge", "lave-linge-seche-linge/seche-linge"),
  ...S("lave-linge-sechants", "lave-linge-seche-linge/machine-a-laver-sechante"),
  ...S("lave-vaisselle", "lave-vaisselle/lave-vaisselles", "lave-vaisselle/lave-vaisselle-encastrable"),
  ...S("refrigerateurs", "frigo-congelateur/frigo-congelateur", "frigo-congelateur/frigo-pose-libre", "frigo-congelateur/frigo-americain-french-doors", "frigo-congelateur/frigo-encastrable"),
  ...S("congelateurs", "frigo-congelateur/congelateur", "frigo-congelateur/congelateur-encastrable"),
  ...S("fours", "four-encastrable-a-vapeur/four-encastrable", "four-encastrable-a-vapeur/four-a-vapeur"),
  ...S("micro-ondes", "four-encastrable-a-vapeur/micro-onde", "four-encastrable-a-vapeur/micro-ondes-encastrable"),
  ...S("cuisinieres", "four-encastrable-a-vapeur/cuisiniere-induction-vitroceramique-ou-electrique", "four-encastrable-a-vapeur/cuisiniere-au-gaz"),
  ...S("robots-cuisine", "aide-culinaire-mixeur-robot/tous-les-robot-de-cuisine/robot-patissier", "aide-culinaire-mixeur-robot/tous-les-robot-de-cuisine/robot-chauffant", "aide-culinaire-mixeur-robot/tous-les-robot-de-cuisine/robot-multifonction"),
  ...S("blenders", "aide-culinaire-mixeur-robot/blenders"),
  ...S("deshumidificateurs", "airco-air-pur-chauffage/deshumidificateur"),
  ...S("purificateurs-air", "airco-air-pur-chauffage/purificateur-d-air"),
  ...S("climatiseurs", "airco-air-pur-chauffage/airco-et-ventilateurs"),
  ...S("aspirateurs-traineaux", "aspirateur-nettoyage/aspirateur-traineau"),
  ...S("taques", "taques-et-hottes/taque-a-induction", "taques-et-hottes/taque-avec-hotte-integree", "taques-et-hottes/taque-au-gaz"),
  ...S("hottes", "taques-et-hottes/hotte"),
  ...S("rasoirs", "rasage-soin-du-corps/rasoir-electrique", "rasage-soin-du-corps/tondeuse-a-barbe-nez-ou-bodygroom"),
  ...S("seche-cheveux", "soin-du-cheveu/seche-cheveux", "soin-du-cheveu/lisseur", "soin-du-cheveu/fer-a-boucler-hairstyler"),
  ...S("centrales-vapeur", "repassage-couture-soin-du-linge/centrale-vapeur", "repassage-couture-soin-du-linge/fer-a-repasser", "repassage-couture-soin-du-linge/defroisseur"),
  ...S("liseuses", "tablette-liseuse/liseuse"),
  ...S("nettoyeurs-sol", "aspirateur-nettoyage/nettoyeur-de-sol-2-en-1"),
  ...C("gsm-smartphone/apple-iphone", "gsm-smartphone/smartphone-samsung", "gsm-smartphone/smartphone", "appareils-photo/appareil-photo-hybride", "aspirateur-nettoyage/aspirateur-balai", "aspirateur-nettoyage/aspirateur-robot", "cafe/machine-a-dosettes-capsules", "cafe/machine-a-expresso", "cafe/machine-a-expresso-full-automatique", "cuisson-friteuse/airfryer", "home-cinema/soundbar", "imprimante-scanner/imprimante", "imprimante-scanner/imprimante-laser", "hygiene-bucco-dentaire/brosse-a-dents-electrique", "ecrans-pc/ecran-pc-gaming", "gaming/console-de-jeux", "montre-connectee-bracelet-connecte/montre-connectee-activity-tracker-ou-montre-de-sport", "montre-connectee-bracelet-connecte/montre-de-sport", "creation-de-contenu/camera-sport-ou-360", "television/televiseur-oled", "television/tv-lcd-led-oled", "mini-chaine-enceinte-sans-fil/enceinte-bluetooth", "mini-chaine-enceinte-sans-fil/enceinte-sans-fil-multiroom-ou-wi-fi", "mp3-casque-ecouteurs/casque", "mp3-casque-ecouteurs/ecouteurs", "ordinateurs-laptops-desktops/laptop-tablette-pc-ou-hybride-convertible", "tablette-liseuse/apple-ipad", "tablette-liseuse/tablette-samsung"),
];
