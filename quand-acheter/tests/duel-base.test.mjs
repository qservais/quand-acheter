// Duels (src/lib/duel-base.ts) : l'écart se calcule à version égale et à prix fiable ; sinon il ne fonde ni « économie » ni conseil.
import { test } from "node:test";
import assert from "node:assert/strict";
import { base, commun } from "../src/lib/duel-base.ts";
const cap = (name, min, isolee = false) => ({ name, min, p: `${name}@${min}`, isolee });
const modele = (caps, entree = caps.toSorted((a, b) => Number(a.isolee) - Number(b.isolee) || a.min - b.min)[0]) => ({ on: true, min: entree.min, caps, list: [entree.p] });
test("même capacité à prix fiable des deux côtés : l'écart porte sur elle, pas sur les prix d'entrée", () => {
  const a = modele([cap("256 Go", 979)]), b = modele([cap("128 Go", 795), cap("256 Go", 899)]);
  assert.deepEqual(base(a, b), { mode: "egal", pa: 979, pb: 899, g: 80, n: "256 Go", ca: "256 Go", cb: "128 Go" });
});
test("iPhone 17 / iPhone 16 du 31/12/2026 : la seule version commune est une annonce isolée, pas d'économie annoncée", () => {
  const a = modele([cap("256 Go", 996.99), cap("512 Go", 1299)]), b = modele([cap("128 Go", 795), cap("256 Go", 688.59, true)]);
  const x = base(a, b);
  assert.equal(x.mode, "different"); assert.equal(x.ca, "256 Go"); assert.equal(x.cb, "128 Go");
  assert.equal(commun(a, b).sur, false); assert.equal(commun(a, b).n, "256 Go");
});
test("une version commune sûre passe devant une plus petite, isolée", () => {
  const a = modele([cap("128 Go", 700, true), cap("256 Go", 900)]), b = modele([cap("128 Go", 650), cap("256 Go", 800)]);
  assert.equal(base(a, b).n, "256 Go");
});
test("capacité différente et aucune version commune : « different »", () => {
  assert.equal(base(modele([cap("256 Go", 979)]), modele([cap("128 Go", 795)])).mode, "different");
  assert.equal(commun(modele([cap("256 Go", 979)]), modele([cap("128 Go", 795)])), null);
});
test("sans capacité (gammes, consoles) : les prix d'entrée", () => {
  assert.deepEqual(base({ on: true, min: 549, caps: [], list: ["x"] }, { on: true, min: 499, caps: [], list: ["y"] }), { mode: "entree", pa: 549, pb: 499, g: 50, ca: undefined, cb: undefined });
});
test("un des deux en rupture : pas de base", () => { assert.equal(base({ on: false, min: 0, caps: [], list: [] }, modele([cap("128 Go", 795)])), null); });
test("site néerlandais : « 1 TB » vaut plus que « 256 GB », la base reste la plus petite version commune", () => {
  const a = modele([cap("1 TB", 2299), cap("256 GB", 1520)]), b = modele([cap("1 TB", 1979), cap("256 GB", 1067)]);
  assert.equal(base(a, b).n, "256 GB"); assert.equal(base(a, b).g, 453);
});
