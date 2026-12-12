import test from "node:test"; import assert from "node:assert/strict"; import { motsFr } from "./noms-nl.mjs";
test("mots néerlandais des titres français de bol", () => {
  for (const [a, b] of [
    ["koelkast américain Samsung RS70", "Réfrigérateur américain Samsung RS70"], ["Pokémon Kaarten, Elite Trainer Box", "Cartes Pokémon, Elite Trainer Box"],
    ["LUVION® Essential 2 Babyphone, Babyfoon avec caméra", "LUVION® Essential 2 Babyphone avec caméra"], ["Booster Box (Engels, 24 packs)", "Booster Box (anglais, 24 packs)"],
    ["Adult Medium Breed Kip, Nourriture pour chiens", "Adult Medium Breed Poulet, Nourriture pour chiens"],
    ["Maan matras ®, Mousse froide", "Maan matras ®, Mousse froide"], ["tiptoi Create", "tiptoi Create"], ["Engelhart jeu d'échecs", "Engelhart jeu d'échecs"], ["Huisdierentuin.nl Lit", "Huisdierentuin.nl Lit"], ["eufy E340", "eufy E340"],
  ]) assert.equal(motsFr(a), b);
});
