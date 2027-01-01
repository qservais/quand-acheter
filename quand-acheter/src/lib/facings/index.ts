import { lisible, type Facing } from "./types";
import { kilo } from "./kilo";
import { encre } from "./encre";
import { electro } from "./electro";
import { tech } from "./tech";
import { saison } from "./saison";
import { meubles } from "./meubles";
import { tcg } from "./tcg";
import { lego } from "./lego";
import { rayons } from "./rayons";
import { consoles } from "./consoles";
import { societe, puzzles, coffrets } from "./jouets";
// Chaque famille de rayons a son facing ; un rayon absent garde la présentation par défaut.
export const FACINGS: Facing[] = [kilo, encre, electro, tech, saison, meubles, tcg, lego, societe, puzzles, coffrets, consoles, rayons].map((f) => f.reperes ? { ...f, reperes: (cat: string) => f.reperes!(cat).map(lisible) } : f);
export const facing = (cat: string) => FACINGS.find((f) => f.cats.includes(cat));
export { etiquettes, type Facing, type Repere, type Carte } from "./types";
