// Tri des fiches d'un rayon (src/lib/tri.ts, utilisé par components/Sort.tsx) : rang exact, pas de prix arrondi.
import { test } from "node:test";
import assert from "node:assert/strict";
import { rangs } from "../src/lib/tri.ts";

test("179,99 € passe avant 180,00 € (Math.round leur donnait le même order)", () => {
  assert.deepEqual(rangs([180, 179.99, 180.4]), [1, 0, 2]);
  assert.deepEqual(rangs([-180, -179.99]), [0, 1]); // prix décroissant
});
test("à égalité, l'ordre de la page ; une valeur absente va à la fin", () => {
  assert.deepEqual(rangs([5, 5, 1]), [1, 2, 0]);
  assert.deepEqual(rangs([NaN, 3, 2]), [2, 1, 0]);
  assert.deepEqual(rangs([]), []);
});
