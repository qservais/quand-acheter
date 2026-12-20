// Fiche produit ouverte aux moteurs (index + sitemap).
// wanneerkopen.com (domaine jeune) : 14 jours de prix distincts au moins. Le 9 décembre 2026, Google a déclassé tout le site
// (positions 18 → 50) alors que 32 500 fiches sur 33 600 pages étaient indexées avec 3 jours de relevés : trop de pages minces.
// Et un nom néerlandais connu (enNeerlandais, config/langues.mjs) : sans lui, une fiche bol, IKEA ou Maxi Zoo porte un nom français
// passé mot à mot (config/noms-nl.mjs) ; elle reste en ligne, en noindex et hors sitemap, jusqu'à ce que scripts/noms-nl.mjs lise son nom.
// quandacheter.com garde la règle commune (listed).
import fs from "node:fs";
import path from "node:path";
import { enNeerlandais } from "../../config/langues.mjs";
import { LANGUE } from "./langue";
import { listed } from "./offers";
import { stale, type Product } from "./data";
export const JOURS_NL = 14;
// data/nl.json { p: { id: [nom publié ou null, chemin] } } ; fichier illisible : aucune fiche bol, IKEA ou Maxi Zoo n'est ouverte.
let noms: { p: Record<string, [string | null, string]> } | null = null;
const nomsNl = () => noms ??= (() => { try { return JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "nl.json"), "utf8")); } catch { return { p: {} }; } })()!;
const nomNeerlandais = (p: Product) => enNeerlandais(p, nomsNl()) && nomsNl().p[p.id]?.[0] !== null;
export const ficheOuverte = (p: Product) => (LANGUE as string) === "nl" ? !stale(p) && new Set(p.history.map((h) => h.d)).size >= JOURS_NL && nomNeerlandais(p) : listed(p);
