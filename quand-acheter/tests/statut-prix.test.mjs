// État d'un prix (lib/statut-prix) : une offre unique suivie est fiable, un prix neuf ou une chute d'un jour reste à confirmer, quel que soit le magasin.
import { test } from "node:test";
import assert from "node:assert/strict";
import { statut, chute } from "../src/lib/statut-prix.ts";
const jours = (n, p, debut = 1) => Array.from({ length: n }, (_, i) => ({ d: `2026-12-${String(debut + i).padStart(2, "0")}`, p }));
const e = (x) => ({ stock: true, age: 0, jours: 20, prix: 100, offres: 1, historique: jours(20, 100), ...x });
test("un seul magasin, historique stable : offre unique fiable", () => assert.deepEqual(statut(e({})), { statut: "unique", raison: null }));
test("un seul magasin, apparu depuis deux jours : à confirmer", () => assert.deepEqual(statut(e({ jours: 2, historique: jours(2, 100) })), { statut: "a-confirmer", raison: "peu-de-releves" }));
test("deux magasins, prix confirmé : plusieurs offres", () => assert.equal(statut(e({ offres: 2 })).statut, "plusieurs"));
test("deux magasins ne suffisent pas : prix vu deux jours, à confirmer", () => assert.equal(statut(e({ offres: 2, jours: 2 })).statut, "a-confirmer"));
test("forte baisse relevée trois jours de suite : confirmée", () => assert.equal(statut(e({ prix: 60, historique: [...jours(17, 100), ...jours(3, 60, 18)] })).statut, "unique"));
test("prix suspect : 40 % sous le prix habituel, vu un seul jour", () => assert.deepEqual(statut(e({ prix: 60, historique: [...jours(19, 100), ...jours(1, 60, 20)] })), { statut: "a-confirmer", raison: "chute-recente" }));
test("petite baisse d'un jour : pas suspecte", () => assert.equal(statut(e({ prix: 90, historique: [...jours(19, 100), ...jours(1, 90, 20)] })).statut, "unique"));
test("indisponible", () => assert.equal(statut(e({ stock: false })).statut, "indisponible"));
test("offre plus revue depuis trois jours : à confirmer", () => assert.deepEqual(statut(e({ age: 3 })), { statut: "a-confirmer", raison: "ancien" }));
test("chute : jours au prix du jour et prix habituel d'avant", () => assert.deepEqual(chute(60, [...jours(5, 100), ...jours(2, 60, 6)]), { jours: 2, avant: 100 }));
