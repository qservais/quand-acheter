// Une fiche dont le magasin ne vend plus le produit continue chez le magasin affilié qui l'a en stock (Switch 2 à 499,99 € chez DreamLand, cachée parce que
// Coolblue l'avait retirée ; 377 fiches belges le 1/01/2027).
import { test } from "node:test";
import assert from "node:assert/strict";
import { repreneur, reprendre } from "../src/lib/reprise.ts";
const J = Date.parse("2027-01-01T12:00:00Z"), ici = () => true;
const p = { id: "coolblue-959850", merchant: "coolblue", url: "https://c", lastSeen: "2026-12-18", history: [{ d: "2026-12-01", p: 569, s: 1 }, { d: "2026-12-18", p: 549, s: 1 }], doubt: 3 };
const o = (x) => ({ u: "https://d", p: 499.99, s: 1, d: "2027-01-01", h: [["2026-12-10", 549.99], ["2026-12-27", 499.99]], ...x });
test("magasin muet depuis plus de 10 jours : la fiche passe au magasin qui vend, avec ses propres prix", () => {
  const r = reprendre(p, { dreamland: o() }, J, ici);
  assert.equal(r.merchant, "dreamland"); assert.equal(r.id, p.id); assert.equal(r.url, "https://d"); assert.equal(r.lastSeen, "2027-01-01"); assert.equal(r.doubt, undefined);
  // Un prix stable n'a qu'un point : les derniers jours où il a été revu sont rendus, jamais avant ce point. Aucun prix de l'ancien magasin n'y est mêlé.
  assert.deepEqual(r.history.map((h) => [h.d, h.p]), [["2026-12-10", 549.99], ["2026-12-27", 499.99], ["2026-12-30", 499.99], ["2026-12-31", 499.99], ["2027-01-01", 499.99]]);
  assert.deepEqual(r.avant, { merchant: "coolblue", history: p.history, lastSeen: "2026-12-18" });
});
test("la moins chère des offres en stock, fraîches et permises", () => {
  const l = { a: o({ p: 300, s: 0 }), b: o({ p: 310, d: "2026-12-27" }), c: o({ p: 320 }), d: o({ p: 400 }), e: o({ p: 350 }), coolblue: o({ p: 100 }) };
  assert.equal(repreneur(p, l, J, (id) => id !== "c")[0], "e");
});
test("rien ne change tant que le magasin de la fiche répond, ou sans repreneur", () => {
  const v = { ...p, lastSeen: "2026-12-30" }; assert.equal(reprendre(v, { dreamland: o() }, J, ici), v);
  assert.equal(reprendre(p, {}, J, ici), p); assert.equal(reprendre(p, undefined, J, ici), p); assert.equal(reprendre(p, { dreamland: o() }, J, () => false), p);
});
