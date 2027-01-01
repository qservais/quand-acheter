import assert from "node:assert/strict";
import test from "node:test";
import { ANNONCES, annonce, enCours } from "../config/soldes-annonces.mjs";
const l = [{ id: "a", prix: 100, du: "2027-01-02", au: "2027-01-31" }];
test("annonce : dates incluses, prix relevé égal au prix annoncé", () => {
  assert.equal(annonce("a", 100, "2027-01-02", l), true);
  assert.equal(annonce("a", 100, "2027-01-31", l), true);
  assert.equal(annonce("a", 100, "2027-01-01", l), false);
  assert.equal(annonce("a", 100, "2027-02-01", l), false);
  assert.equal(annonce("a", 90, "2027-01-10", l), false);
  assert.equal(annonce("b", 100, "2027-01-10", l), false);
  assert.deepEqual(enCours("2027-01-01", l), []);
  assert.deepEqual(enCours("2027-01-02", l), ["a"]);
});
test("annonces : dans la période légale des soldes, une fois par produit", () => {
  for (const x of ANNONCES) assert.ok(x.prix > 0 && x.du <= x.au && /-01-(0[2-9]|[12]\d|3[01])$|-07-/.test(x.du), x.id);
  assert.equal(new Set(ANNONCES.map((x) => x.id)).size, ANNONCES.length);
});
