// Une console vendue par un revendeur bien au-dessus du prix du même modèle dans un autre magasin n'est jamais un « Bon moment », même à son plus bas
// (PS5 numérique à 1 029 € chez bol, 599,99 € chez DreamLand, 1/01/2027).
import { test } from "node:test";
import assert from "node:assert/strict";
import { modele, repere, ECART } from "../src/lib/console-modele.ts";
import { horsMarche, rejuger } from "../src/lib/score.ts";
test("modèle lu dans le nom ; rien pour un accessoire ou une console inconnue", () => {
  const t = { "Sony Playstation 5 Pro": "PS5 Pro", "PS5 Pro Digital 2TB White Console": "PS5 Pro", "PlayStation 5, Édition Digital, Inclut 8 objets cosmétiques": "PS5 numérique", "Pack Sony Playstation 5 Slim, Noir, Blanc, 16384 Mo": "PS5 avec lecteur",
    "Nintendo Switch 2, Pack Pokémon Pokopia": "Switch 2", "Nintendo Switch OLED Blanc": "Switch OLED", "Nintendo Switch Lite Corail": "Switch Lite", "Xbox Series X 1 To": "Xbox Series X" };
  for (const [n, m] of Object.entries(t)) assert.equal(modele(n), m, n);
  for (const n of ["PlayStation 5 Portal Lecteur à Distance", "Manette PlayStation 5", "Lenovo Legion Go S", "Steam Deck OLED"]) assert.equal(modele(n), null, n);
});
test("prix de référence : l'offre la moins chère du même modèle hors bol, seulement si l'écart est net", () => {
  const l = [{ modele: "PS5 avec lecteur", prix: 699, chez: "Coolblue" }, { modele: "PS5 avec lecteur", prix: 649.99, chez: "DreamLand" }, { modele: "PS5 numérique", prix: 599.99, chez: "DreamLand" }];
  assert.equal(ECART, 1.25);
  assert.deepEqual(repere("Pack Sony Playstation 5 Slim, Noir", 1029, l), { ...l[1], max: 649.99 * ECART });
  assert.equal(repere("Pack Sony Playstation 5 Slim, Noir", 750, l), null); // pack avec un jeu : écart normal
  assert.equal(repere("Sony PlayStation 5 Pro", 1899, l), null); // aucun autre magasin : rien d'inventé
});
test("avis : « Bon moment » devient « Prix haut » avec la preuve, et le prix bol en direct ne le rétablit pas", () => {
  const h = Array.from({ length: 30 }, (_, i) => ({ d: new Date(Date.now() - (29 - i) * 864e5).toISOString().slice(0, 10), p: i < 20 ? 1100 : 1029, s: 1 }));
  const r = { modele: "PS5 avec lecteur", prix: 649.99, chez: "DreamLand", max: 812 };
  const bon = { label: "Bon moment", tone: "good", reason: "x", current: 1029, min30: 1029, min90: 1029, minAll: 1029, max90: 1100, days: 30, fakePromo: false };
  const v = horsMarche(bon, r);
  assert.equal(v.label, "Prix haut"); assert.equal(v.tone, "wait"); assert.match(v.reason, /^PS5 avec lecteur : 649,99\s€ chez DreamLand\.$/);
  const j = { v, h, mag: "Bol", actuel: { p: 1029, stock: true } };
  assert.equal(rejuger(j, { prix: 1019, nom: "Bol" }).label, "Prix haut");
  assert.notEqual(rejuger(j, { prix: 700, nom: "Bol" }).label, "Prix haut");
});
