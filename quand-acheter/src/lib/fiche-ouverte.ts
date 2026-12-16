// Fiche produit ouverte aux moteurs (index + sitemap).
// wanneerkopen.com (domaine jeune) : 14 jours de prix distincts au moins. Le 9 décembre 2026, Google a déclassé tout le site
// (positions 18 → 50) alors que 32 500 fiches sur 33 600 pages étaient indexées avec 3 jours de relevés : trop de pages minces.
// quandacheter.com garde la règle commune (listed).
import { LANGUE } from "./langue";
import { listed } from "./offers";
import { stale, type Product } from "./data";
export const JOURS_NL = 14;
export const ficheOuverte = (p: Product) => (LANGUE as string) === "nl" ? !stale(p) && new Set(p.history.map((h) => h.d)).size >= JOURS_NL : listed(p);
