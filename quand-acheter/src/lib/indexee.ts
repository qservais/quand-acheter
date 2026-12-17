// Ouverture aux moteurs d'une page « quand acheter » (/quand-acheter/{famille}/) : une seule règle pour le noindex, le plan du site et les liens internes.
// Une famille est indexée si elle passe le seuil de chaque silo qui la concerne ; chaque seuil vaut « vrai » pour les familles des autres silos.
// TV et Apple : historique suffisant (lib/families, ouverture) ; consoles : consoles en stock et relevés (lib/consoles-silo) ; Galaxy S : versions en stock (lib/galaxy-s) ;
// smartphones : modèles suivis (lib/smartphones-silo) ; électroménager : donnée propre des nouvelles filles (lib/silo-electro) ; écouteurs : lignée ou Cyber Monday (lib/ecouteurs-silo).
import { families, ouverte, type Family } from "./families";
import { filleOk as consoles } from "./consoles-silo";
import { gsOk } from "./galaxy-s";
import { filleOk as smartphones } from "./smartphones-silo";
import { filleOk as electro } from "./silo-electro";
import { filleOk as ecouteurs } from "./ecouteurs-silo";
import { PAYS } from "./pays-site";
import { QA_FR } from "../../config/langues.mjs";
// Variante France (PAYS « FR ») : les pages du silo électroménager (QA_FR) restent belges (lib/france, BELGES) : jamais de lien vers elles sous /fr/.
export const indexee = (f: Family) => ouverte(f) && consoles(f) && gsOk(f.slug) && smartphones(f.slug) && electro(f) && ecouteurs(f) && !(PAYS === "FR" && QA_FR.has(f.slug));
// Familles indexées : les seules qui reçoivent des liens (menu, accueil, fiches, marques, recherche, llms.txt, sélections, hub Apple), comme le plan du site.
let l: Family[] | null = null;
export const indexees = () => l ??= families.filter(indexee);
