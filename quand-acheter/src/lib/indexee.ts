// Ouverture aux moteurs d'une page « quand acheter » (/quand-acheter/{famille}/) : une seule règle pour le noindex, le plan du site et les liens internes.
// Une famille est indexée si elle passe le seuil de chaque silo qui la concerne ; chaque seuil vaut « vrai » pour les familles des autres silos.
// TV et Apple : historique suffisant (lib/families, ouverture) ; consoles : consoles en stock et relevés (lib/consoles-silo) ; Galaxy S : versions en stock (lib/galaxy-s) ;
// smartphones : modèles suivis (lib/smartphones-silo) ; électroménager : donnée propre des nouvelles filles (lib/silo-electro) ; écouteurs : lignée ou Cyber Monday (lib/ecouteurs-silo).
import { ouverte, type Family } from "./families";
import { filleOk as consoles } from "./consoles-silo";
import { gsOk } from "./galaxy-s";
import { filleOk as smartphones } from "./smartphones-silo";
import { filleOk as electro } from "./silo-electro";
import { filleOk as ecouteurs } from "./ecouteurs-silo";
export const indexee = (f: Family) => ouverte(f) && consoles(f) && gsOk(f.slug) && smartphones(f.slug) && electro(f) && ecouteurs(f);
