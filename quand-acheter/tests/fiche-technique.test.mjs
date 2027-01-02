// Fiche technique, 2/01/2027 : 1 256 ordinateurs affichaient leur mémoire vive à la place du stockage ; 3 500 codes-barres partaient sans leurs zéros vers Google.
import test from "node:test";
import assert from "node:assert/strict";
import "../scripts/charge-ts.mjs";
const { cles, gtin13 } = await import("../src/lib/specs.ts");
const s = (l) => ({ g: [["x", l]], src: "magasin" }), lu = (cat, l) => Object.fromEntries(cles(cat, s(l), 12));
test("ordinateur : « Mémoire interne » est la mémoire vive, le SSD est le stockage", () => {
  for (const cat of ["ordinateurs-portables", "pc-bureau"]) {
    const x = lu(cat, [["Mémoire interne maximale", "64 GB"], ["Mémoire interne", "8 GB"], ["Capacité de stockage SSD", "512 GB"]]);
    assert.match(x["Stockage"], /^512/); assert.match(x["Mémoire vive"], /^8 /);
    assert.equal(lu(cat, [["Mémoire interne", "8 GB"]])["Stockage"], undefined);
  }
});
test("téléphone et tablette : la capacité de stockage d'abord, sinon la mémoire interne", () => {
  assert.match(lu("smartphones", [["Mémoire interne", "256 GB"]])["Stockage"], /^256/);
  assert.match(lu("tablettes", [["Mémoire interne", "8 GB"], ["Capacité de stockage interne", "128 GB"]])["Stockage"], /^128/);
});
test("gtin13 : treize chiffres, zéros de tête compris", () => {
  assert.equal(gtin13("45496337506"), "0045496337506"); assert.equal(gtin13("4711474992192"), "4711474992192"); assert.equal(gtin13(null), undefined); assert.equal(gtin13("12AB"), undefined);
});
