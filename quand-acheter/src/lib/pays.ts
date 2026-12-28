// Pays des pages et pays de livraison des magasins. Principe : on achète le moins cher qu'on peut se faire livrer.
// Une offre n'apparaît sur une fiche que si le magasin livre le pays de la fiche (champ « livre » des fichiers config/merchants.mjs,
// config/sellers.mjs et config/marchands-fr.mjs ; sources : france/LISEZMOI.md).
import path from "node:path";
import { estSuivi, MERCHANTS } from "../../config/merchants.mjs";
import { SELLERS } from "../../config/sellers.mjs";
import { lienFr, MARCHANDS_FR, PAR_UNIVERS } from "../../config/marchands-fr.mjs";
import { groupe } from "./data";
import { lireJson } from "./lire-json";
import { PAYS, type Pays } from "./pays-site";
// Pays des pages construites (src/lib/pays-site.ts) : "BE" pour quandacheter.com (et wanneerkopen.com), "FR" pour la variante /fr/.
export { PAYS, type Pays };
// Boutiques françaises qui livrent la Belgique dans « Comparer aussi » des fiches belges. Le site néerlandais n'en montre pas (nl/patchs.mjs).
export const AVEC_BOUTIQUES_FR = true;
type Livre = { id: string; livre?: string[] };
export const livre = (id: string, pays: Pays = PAYS) => !!([...MERCHANTS, ...SELLERS] as Livre[]).find((m) => m.id === id && m.livre)?.livre?.includes(pays);
// Jeux dématérialisés : aucune autre boutique ne vend ce modèle.
export const sansBoutiques = (cat: string) => cat === "jeux-pc";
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
// Recherche envoyée aux magasins : le code-barres (EAN-13, ou UPC-12 complété d'un 0), sinon le nom nettoyé.
// Les noms Coolblue sont longs (« PROLED 16 Pouces M5 Pro (CPU 18 Cœurs / GPU 20 Cœurs) 24 Go/1 To Argent QWERTY ») : les moteurs des magasins ne trouvent rien.
export const ean = (gtin?: string | null) => gtin && /^\d{13}$/.test(gtin) ? gtin : gtin && /^\d{12}$/.test(gtin) ? `0${gtin}` : null;
export const nomCourt = (name: string) => name.replace(/\([^)]*\)/g, " ").replace(/\bPROLED\b/gi, " ").replace(/\b(QWERTY|AZERTY|QWERTZ)\b/gi, " ")
  .replace(/(\d+(?:[.,]\d+)?)\s*(?:pouces|inch|″|")/gi, "$1").replace(/\s*\/\s*/g, " ").replace(/\s+/g, " ").trim();
// Page exacte chez Amazon.fr, par code-barres sans zéros de tête (scripts/amazon.mjs) ; produit pas encore trouvé : lien de recherche.
let asins: Record<string, [string | null, string]> | null = null;
const asin = (gtin?: string | null) => gtin ? (asins ??= lireJson<Record<string, [string | null, string]>>(path.join(process.cwd(), "data", "amazon.json"), {}))[gtin.replace(/^0+/, "")]?.[0] : null;
export const liensBoutiques = (name: string, gtin: string | null | undefined, cat: string, pays: Pays = PAYS) => {
  // Amazon cherche mal par code-barres (souvent aucun résultat) : on lui donne le nom du produit.
  const q = ean(gtin) ?? nomCourt(name), nom = nomCourt(name);
  return boutiques(cat, pays).map((m) => { const x = /^amazon/.test(m.id) ? lienFr(m, nom, asin(gtin)) : lienFr(m, q); return { name: m.nom, aff: estSuivi(x.url), url: x.url, livre: m.livre as string[] }; }).filter((x) => x.aff);
};
