// Une fiche peut-elle faire naître une page ouverte aux moteurs (marque, duel, coffrets, budget, tranche de prix) ? Oui si elle date d'avant l'import complet des flux, ou si elle remplit
// elle-même la règle d'ouverture (lib/fiche-ouverte). Les 2 000 fiches entrées d'un coup ouvraient sinon 40 pages belges et 37 néerlandaises le même jour,
// et en remplaçaient deux déjà en ligne (essai du 1/01/2027). Ouvrir plus de pages reste une décision de Quentin (27/12/2026).
import type { Product } from "./data";
import { ficheOuverte } from "./fiche-ouverte";
export const IMPORT_COMPLET = "2027-01-02";
export const murie = (p: Product) => p.firstSeen < IMPORT_COMPLET || ficheOuverte(p);
