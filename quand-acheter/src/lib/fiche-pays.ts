// Ce qu'une fiche montre selon le pays de la page : offres des magasins qui livrent, autres boutiques, promo, indexation.
import type { Product } from "./data";
import { elsewhere } from "./market";
import { listed, offers, type Offer } from "./offers";
import { promo } from "./soldes";
import { livre, liensBoutiques, PAYS, type Pays } from "./pays";
import { PAS_EN_FRANCE, SEULS_FR } from "../../config/merchants.mjs";
export const offresPays = (p: Product, pays: Pays = PAYS): Offer[] => offers(p).filter((o) => livre(o.id, pays));
// « Comparer aussi » : liens des magasins belges et des boutiques françaises qui livrent le pays.
export const ailleurs = (p: Product, pays: Pays = PAYS) => pays === "BE" ? elsewhere(p.name, p.gtin, p.category)
  : [...elsewhere(p.name, p.gtin, p.category).filter((o) => o.livre.includes(pays) && !liensBoutiques(p.name, p.gtin, p.category, "BE").some((x) => x.name === o.name)), ...liensBoutiques(p.name, p.gtin, p.category, pays)];
// Promo vérifiée : seulement si le magasin suivi livre le pays de la page.
export const promoPays = (p: Product, pays: Pays = PAYS) => livre(p.merchant, pays) ? promo(p) : null;
// Fiche France ouverte aux moteurs : règle « listed » et au moins une offre chiffrée livrable en France (en stock ou en magasin).
// Une boutique française affiliée ne suffit pas : un lien de recherche sans prix ne fait pas une page utile (le reste : noindex,follow, hors sitemap).
// Les fiches bol (PAS_EN_FRANCE) ne sont pas construites sous /fr/ : jamais ouvertes là-bas.
// La fiche belge peut être fermée (règle plus stricte depuis le 27/12/2026, ouverteBe) : les deux ne se citent alors pas en hreflang (lib/france, versFr).
export const indexableFr = (p: Product) => !PAS_EN_FRANCE.has(p.merchant) && listed(p) && offresPays(p, "FR").some((o) => o.stock || o.store);
// Aucune offre livrable : une offre vide au prix de référence, pour que la page se construise (rien n'est montré comme achetable).
export const aucune = (p: Product, prix: number): Offer => ({ id: "", name: "", url: "", price: prix, stock: false, date: p.lastSeen, own: false, aff: false });
// Fiche France seulement (magasin qui ne livre pas la Belgique, Costway) : historique et avis viennent de prix relevés en France, pas en Belgique.
export const releveFr = (p: Product) => SEULS_FR.has(p.merchant);
