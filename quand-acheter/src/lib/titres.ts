import { anAchat } from "./events";
import type { Category } from "./data";
// Titre des pages rayon : la question telle qu'on la tape (« quand acheter une TV »), l'année d'achat
// (recalculée à chaque publication : en décembre, déjà l'année suivante), puis ce que la page a en plus.
// « plus » reste dans la signature : les pages le passent encore, la description porte déjà ce détail.
export const titreQuand = (c: Category, _plus?: string) => `Quand acheter ${c.one} moins cher ? Meilleur moment en ${anAchat()}`;
