// scripts/codes.mjs : le code-barres du produit, retrouvé sous le code du carton (Coolblue) ou dans un code collé, et rien d'un code impossible.
import { test } from "node:test";
import assert from "node:assert/strict";
import { cleEan, codeProduit } from "../scripts/codes.mjs";
test("clé de contrôle, zéros de tête perdus par un flux acceptés", () => {
  assert.equal(cleEan("8806097998587"), true); assert.equal(cleEan("17817852470"), true);
  assert.equal(cleEan("8806097998588"), false); assert.equal(cleEan("123456789012345678"), false); assert.equal(cleEan(""), false);
});
test("code-barres du produit", () => {
  assert.equal(codeProduit("8806097998587"), "8806097998587"); assert.equal(codeProduit("0017817852470"), "0017817852470");
  // Code du carton (14 chiffres, 1 à 8 devant) : mêmes produits que bol-3045380404106 et vandenborre-0606449172003.
  assert.equal(codeProduit("13045380404103"), "3045380404106"); assert.equal(codeProduit("10606449172000"), "0606449172003");
  // Code LEGO collé à d'autres chiffres dans le flux Coolblue (Tower Bridge 21067).
  assert.equal(codeProduit("205702018063705371"), "5702018063705"); assert.equal(codeProduit("205702018069844"), "5702018069844");
  for (const e of ["1400000005", "1304538002485410604010802", "871010394104", "", null, undefined]) assert.equal(codeProduit(e), null);
});
