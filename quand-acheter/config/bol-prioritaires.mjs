// Modèles prioritaires : cherchés par leur nom chez bol, quel que soit leur rang dans la liste « populaires » de la catégorie.
// Sources : recherches Search Console qui amènent sur le site, gammes suivies (config/families.mjs), modèles demandés.
// Un résultat n'est gardé que si son titre contient tous les mots de la recherche, et passe les filtres du rayon (prix plancher, exclusions).
// max : produits gardés au plus pour cette recherche (10 par défaut).
export const PRIORITAIRES = [
  // Consoles et jeu
  { rayon: "consoles", q: "PlayStation 5 Pro" }, { rayon: "consoles", q: "PlayStation 5 Slim" }, { rayon: "consoles", q: "PlayStation Portal" },
  { rayon: "consoles", q: "Xbox Series X" }, { rayon: "consoles", q: "Xbox Series S" }, { rayon: "consoles", q: "Nintendo Switch 2" },
  { rayon: "consoles", q: "Nintendo Switch OLED" }, { rayon: "consoles", q: "ROG Xbox Ally" }, { rayon: "consoles", q: "Legion Go" },
  // Écrans
  { rayon: "ecrans", q: "Odyssey OLED G8" }, { rayon: "ecrans", q: "Odyssey OLED G6" }, { rayon: "ecrans", q: "Odyssey OLED G9" },
  { rayon: "ecrans", q: "Odyssey G5" }, { rayon: "ecrans", q: "UltraGear OLED" }, { rayon: "ecrans", q: "Alienware OLED" },
  // Smartphones
  { rayon: "smartphones", q: "iPhone 17 Pro Max" }, { rayon: "smartphones", q: "iPhone 17 Pro" }, { rayon: "smartphones", q: "iPhone 17" },
  { rayon: "smartphones", q: "iPhone Air" }, { rayon: "smartphones", q: "iPhone 16e" }, { rayon: "smartphones", q: "Galaxy S26 Ultra" },
  { rayon: "smartphones", q: "Galaxy S26" }, { rayon: "smartphones", q: "Galaxy Z Fold7" }, { rayon: "smartphones", q: "Galaxy Z Flip7" },
  { rayon: "smartphones", q: "Galaxy A57" }, { rayon: "smartphones", q: "Galaxy A37" }, { rayon: "smartphones", q: "Pixel 10 Pro" }, { rayon: "smartphones", q: "Pixel 10" },
  // Aspirateurs
  { rayon: "aspirateurs-balais", q: "Dyson V15" }, { rayon: "aspirateurs-balais", q: "Dyson Gen5" }, { rayon: "aspirateurs-balais", q: "Dyson V12" },
  { rayon: "aspirateurs-balais", q: "Dyson V8" }, { rayon: "aspirateurs-balais", q: "Dreame Z30" }, { rayon: "aspirateurs-balais", q: "Samsung Bespoke Jet" },
  // Audio et montres
  { rayon: "ecouteurs-casques", q: "AirPods Pro 3" }, { rayon: "ecouteurs-casques", q: "AirPods 4" }, { rayon: "ecouteurs-casques", q: "WH-1000XM6" },
  { rayon: "ecouteurs-casques", q: "WF-1000XM5" }, { rayon: "ecouteurs-casques", q: "Bose QuietComfort Ultra" }, { rayon: "ecouteurs-casques", q: "Galaxy Buds3 Pro" },
  { rayon: "montres-connectees", q: "Apple Watch Series 11" }, { rayon: "montres-connectees", q: "Apple Watch Ultra 3" }, { rayon: "montres-connectees", q: "Apple Watch SE 3" },
  { rayon: "montres-connectees", q: "Galaxy Watch8" }, { rayon: "montres-connectees", q: "Garmin Fenix 8" }, { rayon: "montres-connectees", q: "Garmin Forerunner 970" },
  // Tablettes et ordinateurs
  { rayon: "tablettes", q: "iPad Air M3" }, { rayon: "tablettes", q: "iPad Pro M5" }, { rayon: "tablettes", q: "iPad mini" }, { rayon: "tablettes", q: "Galaxy Tab S11" },
  { rayon: "ordinateurs-portables", q: "MacBook Air M4" }, { rayon: "ordinateurs-portables", q: "MacBook Pro M5" },
];
