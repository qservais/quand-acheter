// Fiche produit ouverte aux moteurs (index + sitemap).
// wanneerkopen.com : règle propre (lib/fiche-nl, ouverteNl). quandacheter.com garde la règle commune (listed).
import { LANGUE } from "./langue";
import { listed } from "./offers";
import type { Product } from "./data";
import { ouverteNl } from "./fiche-nl";
export { JOURS_NL } from "./fiche-nl";
export const ficheOuverte = (p: Product) => (LANGUE as string) === "nl" ? ouverteNl(p) : listed(p);
