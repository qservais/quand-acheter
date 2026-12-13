import { test } from "node:test";
import assert from "node:assert/strict";
import { verifier, CADEAUX, POSTS } from "./cadeaux.mjs";

const J = "2026-12-14", c = { nom: "X" };
const p = (prix, o = {}) => ({ lastSeen: J, history: [{ d: "2026-01-01", p: 100, s: 1 }, { d: J, p: prix, s: 1 }], ...o });

test("un prix encore au plus bas passe, à un euro près ailleurs", () => {
  assert.equal(verifier(c, p(90), [{ id: "a", prix: 89 }], J), 90);
});
test("refus : prix remonté, épuisé, relevé ancien, moins cher ailleurs, budget dépassé", () => {
  assert.throws(() => verifier(c, p(110), [], J), /déjà vu/);
  assert.throws(() => verifier(c, p(90, { history: [{ d: J, p: 90, s: 0 }] }), [], J), /épuisé/);
  assert.throws(() => verifier(c, p(90, { lastSeen: "2026-12-13" }), [], J), /pas de relevé/);
  assert.throws(() => verifier(c, undefined, [], J), /pas de relevé/);
  assert.throws(() => verifier(c, p(90), [{ id: "a", prix: 80 }], J), /ailleurs/);
  assert.throws(() => verifier(c, p(100), [], J, { max: 100 }), /pas sous/);
});
test("pack : seulement s'il coûte moins que la console seule", () => {
  const s = { nom: "Pack", seule: "y" };
  assert.equal(verifier(s, p(90), [], J, { seule: 95 }), 90);
  assert.throws(() => verifier(s, p(90), [], J, { seule: 90 }), /sans jeu/);
  assert.throws(() => verifier(s, p(90), [], J, {}), /sans jeu/);
});
test("chaque vidéo a trois cadeaux connus", () => {
  for (const x of Object.values(POSTS)) { assert.equal(x.l.length, 3); assert.ok(x.l.every((k) => CADEAUX[k])); }
});
