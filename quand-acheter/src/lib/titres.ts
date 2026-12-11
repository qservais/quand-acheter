import { anAchat } from "./events";
import type { Category } from "./data";
// Titre des pages rayon : la question telle qu'on la tape (« quand acheter une TV »), l'année d'achat
// (recalculée à chaque publication : en décembre, déjà l'année suivante), puis ce que la page a en plus.
// « plus » reste dans la signature : les pages le passent encore, la description porte déjà ce détail.
// Court (moins de 60 signes environ) pour ne pas être coupé dans Google : la question d'abord, puis l'année.
export const titreQuand = (c: Category, _plus?: string) => `Quand acheter ${c.one} ? Meilleur moment en ${anAchat()}`;
// Le nom du site n'est ajouté que s'il tient dans les 60 signes ; sinon le titre est donné tel quel.
export const sansMarque = (t: string, site: string) => `${t} | ${site}`.length > 60;
