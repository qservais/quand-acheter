// Fiche produit ouverte aux moteurs (index + sitemap).
// wanneerkopen.com : règle propre (lib/fiche-nl, ouverteNl). quandacheter.com : le même critère d'utilité (utileNl : un prix qui a bougé et
// deux magasins en stock à comparer), sans les 14 jours ni le nom néerlandais.
// Jusqu'au 27/12/2026, la règle était « listed » (3 dates de prix ou 2 magasins en stock) : 37 900 fiches ouvertes en quatre semaines, dont 35 % à prix plat
// chez un seul magasin. Le 21/12/2026, Google a sorti le site de son index (2 760 affichages par jour, puis 174 ; 28 des 30 pages d'entrée « explorées,
// actuellement non indexées », aucune action manuelle). Les fiches fermées restent en ligne (liens, alertes, achats), en noindex et hors plan du site.
import { LANGUE } from "./langue";
import { stale, type Product } from "./data";
import { ouverteNl, utileNl } from "./fiche-nl";
export { JOURS_NL } from "./fiche-nl";
export const ficheOuverte = (p: Product) => (LANGUE as string) === "nl" ? ouverteNl(p) : !stale(p) && utileNl(p);
