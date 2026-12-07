import type { Facing } from "./types";
import { kilo } from "./kilo";
import { encre } from "./encre";
import { electro } from "./electro";
import { tech } from "./tech";
import { saison } from "./saison";
import { meubles } from "./meubles";
import { jeux } from "./jeux";
import { tcg } from "./tcg";
import { lego } from "./lego";
import { societe, puzzles, coffrets } from "./jouets";
// Chaque famille de rayons a son facing ; un rayon absent garde la présentation par défaut.
export const FACINGS: Facing[] = [kilo, encre, electro, tech, saison, meubles, jeux, tcg, lego, societe, puzzles, coffrets];
export const facing = (cat: string) => FACINGS.find((f) => f.cats.includes(cat));
export { etiquettes, type Facing, type Repere, type Carte } from "./types";
