// L'import complet des flux (2/01/2027) n'ouvre aucune page de marque ni aucun duel à lui seul (lib/murie).
import test from "node:test";
import assert from "node:assert/strict";
import "../scripts/charge-ts.mjs";
const { murie } = await import("../src/lib/murie.ts"), { collections } = await import("../src/lib/collections.ts");
const auj = new Date().toISOString().slice(0, 10), f = (x) => ({ id: "coolblue-1", merchant: "coolblue", url: "https://www.coolblue.be/fr/produit/1/x.html", name: "Klipsch R-50M", brand: "Klipsch", category: "enceintes", image: null, gtin: null, lastSeen: auj, history: [{ d: auj, p: 200, s: 1 }], ...x });
test("une fiche d'avant l'import compte, une fiche neuve à prix plat chez un seul magasin non", () => {
  assert.equal(murie(f({ firstSeen: "2026-12-30" })), true); assert.equal(murie(f({ firstSeen: "2027-01-02" })), false);
});
test("toute marque ouverte aux moteurs a une fiche mûrie", () => {
  for (const c of collections().filter((x) => x.kind === "marque" && x.ok)) assert.ok(c.items.filter(murie).length >= 1, c.path);
  assert.ok(!collections().some((c) => c.path === "/marque/hyperx/"), "l'adresse en ligne est /marque/hyper-x/");
});
