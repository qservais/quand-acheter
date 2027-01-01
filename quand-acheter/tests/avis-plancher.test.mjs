// L'avis se mesure au plus bas relevé de tous les magasins de la fiche (celui que la carte et la fiche affichent), pas au seul magasin de la fiche.
import { test } from "node:test";
import assert from "node:assert/strict";
import { verdict, rejuger } from "../src/lib/score.ts";
const j = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
const h = [{ d: j(40), p: 650 }, { d: j(20), p: 610 }, { d: j(1), p: 599 }];
test("sans autre magasin : au plus bas de la fiche, Bon moment", () => assert.equal(verdict(h).label, "Bon moment"));
test("un autre magasin a été relevé 11 % plus bas (Smeg 599 € contre 538,33 €) : plus de Bon moment, l'écart est dit", () => { const v = verdict(h, undefined, undefined, 538.33); assert.equal(v.label, "Attendre"); assert.match(v.reason, /11 % au-dessus du plus bas relevé/); assert.equal(v.bas, 538.33); });
test("un autre magasin 3 % plus bas : Prix normal, proche du plus bas", () => { const v = verdict(h, undefined, undefined, 582); assert.equal(v.label, "Prix normal"); assert.match(v.reason, /3 % au-dessus/); });
test("plancher au-dessus ou égal au plus bas de la fiche : rien ne change", () => { assert.deepEqual(verdict(h, undefined, undefined, 599), verdict(h)); assert.deepEqual(verdict(h, undefined, undefined, 700), verdict(h)); });
test("prix au niveau du plancher : Bon moment gardé", () => assert.equal(verdict([...h, { d: j(0), p: 540 }], undefined, undefined, 538.33).label, "Bon moment"));
test("avis refait dans le navigateur : le plancher suit", () => { const v = verdict(h, undefined, undefined, 500); const r = rejuger({ v, h, mag: "Coolblue", actuel: { p: 599, stock: true } }, { prix: 590, nom: "Bol" }); assert.notEqual(r.label, "Bon moment"); });
