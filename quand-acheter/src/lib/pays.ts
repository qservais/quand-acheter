// Pays des pages et pays de livraison des magasins. Principe : on achète le moins cher qu'on peut se faire livrer.
// Une offre n'apparaît sur une fiche que si le magasin livre le pays de la fiche (champ « livre » des fichiers config/merchants.mjs,
// config/sellers.mjs et config/marchands-fr.mjs ; sources : france/LISEZMOI.md).
import { MERCHANTS } from "../../config/merchants.mjs";
import { SELLERS } from "../../config/sellers.mjs";
import { lienFr, MARCHANDS_FR, PAR_UNIVERS } from "../../config/marchands-fr.mjs";
import { groupe } from "./data";
export type Pays = "BE" | "FR";
// Pays des pages construites : "BE" pour quandacheter.com (et wanneerkopen.com), "FR" pour la variante /fr/ (scripts/france.mjs).
export const PAYS: Pays = "BE";
// Boutiques françaises qui livrent la Belgique dans « Comparer aussi » des fiches belges. Le site néerlandais n'en montre pas (nl/patchs.mjs).
export const AVEC_BOUTIQUES_FR = true;
type Livre = { id: string; livre?: string[] };
export const livre = (id: string, pays: Pays = PAYS) => !!([...MERCHANTS, ...SELLERS] as Livre[]).find((m) => m.id === id && m.livre)?.livre?.includes(pays);
// Meubles IKEA et jeux dématérialisés : aucune autre boutique ne vend ce modèle.
export const IKEA = new Set(["armoires-dressings", "canapes", "matelas", "lits", "bureaux"]);
export const sansBoutiques = (cat: string) => cat === "jeux-pc" || IKEA.has(cat);
type Univers = keyof typeof PAR_UNIVERS;
const UNIVERS: Record<string, Univers> = { "Gros électroménager": "maison", "Maison et cuisine": "maison", "Soin et beauté": "maison", "Bricolage et jardin": "brico", "Meubles": "meubles", "Animaux": "animaux", "Jouets": "jeux", "Cartes à collectionner (TCG)": "jeux", "Sport et loisirs": "sport" };
const INFO = new Set(["ordinateurs-portables", "ecrans", "pc-bureau", "claviers-souris", "stockage", "routeurs", "imprimantes", "cartes-memoire", "casques-gaming", "jeux-pc"]), MOBILE = new Set(["smartphones", "tablettes", "montres-connectees"]);
const JEUX = new Set(["jeux-video", "consoles", "liseuses"]);
export const universDe = (slug: string): Univers => INFO.has(slug) ? "info" : MOBILE.has(slug) ? "mobile" : JEUX.has(slug) ? "jeux" : groupe(slug) === "High-tech" ? "tech" : UNIVERS[groupe(slug) ?? ""] ?? "autre";
type Boutique = (typeof MARCHANDS_FR)[number];
// Boutiques françaises utiles pour un rayon, parmi celles qui livrent le pays.
export const boutiques = (cat: string, pays: Pays = PAYS): Boutique[] => sansBoutiques(cat) || (pays === "BE" && !AVEC_BOUTIQUES_FR) ? []
  : PAR_UNIVERS[universDe(cat)].map((id) => MARCHANDS_FR.find((m) => m.id === id)).filter((m): m is Boutique => !!m && m.livre.includes(pays));
// Liens de recherche chez ces boutiques : le code-barres, sinon le nom. Affiliés quand le programme est actif.
export const liensBoutiques = (name: string, gtin: string | null | undefined, cat: string, pays: Pays = PAYS) => {
  const q = gtin && /^\d{13}$/.test(gtin) ? gtin : name;
  return boutiques(cat, pays).map((m) => { const x = lienFr(m, q); return { name: m.nom, aff: x.rel.startsWith("sponsored"), url: x.url, livre: m.livre as string[] }; });
};
