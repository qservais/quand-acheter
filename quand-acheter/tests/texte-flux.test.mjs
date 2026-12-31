import test from "node:test";
import assert from "node:assert/strict";
import { phrases } from "../src/lib/texte-flux.ts";
test("un titre collé à la phrase suivante est séparé, pas un nom de produit", () => {
  assert.equal(phrases("La montre des sportifs qui vont loinUne montre légère.Les cartes sont incluses."), "La montre des sportifs qui vont loin\nUne montre légère. Les cartes sont incluses.");
  assert.equal(phrases("Un MacBook Air chez DreamLand, OnePlus et PlayStation 5."), "Un MacBook Air chez DreamLand, OnePlus et PlayStation 5.");
});
test("après une taille, un chiffre ou des capitales ; virgule des pouces rendue", () => {
  assert.equal(phrases("Un format XXLLe smartphone de 6 9 pouces à 120 HzLa dalle suit iOS 27Avec iOS 27"), "Un format XXL\nLe smartphone de 6,9 pouces à 120 Hz\nLa dalle suit iOS 27\nAvec iOS 27");
});
test("un texte coupé au milieu d'une phrase finit à la dernière phrase entière", () => {
  const p = "Un écran lumineux et précis pour toute la famille. ".repeat(10);
  assert.equal(phrases(`${p}Vous partez le matin sans câble et vous tenez une jo`), p.trimEnd());
  assert.equal(phrases("Texte court sans point"), "Texte court sans point");
});
