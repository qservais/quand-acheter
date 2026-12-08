import { anAchat } from "./events";
import type { Category } from "./data";
// Titre des pages rayon : la question telle qu'on la tape (« quand acheter une TV »), l'année d'achat
// (recalculée à chaque publication : en décembre, déjà l'année suivante), puis ce que la page a en plus.
export const titreQuand = (c: Category, plus: string) => `Quand acheter ${c.one} en ${anAchat()} ? ${plus}`;
