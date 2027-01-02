// Soldes : « 30 jours » ne se dit que d'un historique qui couvre la fenêtre. Baisses du jour : un retour après une hausse n'est pas un nouveau prix bas.
// Règles de src/lib/prix-regles.ts, sur des historiques écrits à la main (aucun prix du site codé en dur dans le code).
import { test } from "node:test";
import assert from "node:assert/strict";
import { avantSoldes, fenetre30, mouvement } from "../src/lib/prix-regles.ts";
const jour = (n) => new Date(Date.UTC(2026, 11, 31) - n * 864e5).toISOString().slice(0, 10);
test("suivi depuis 24 jours (mini projecteur du 31/12/2026) : remise dite, mais pas « 30 jours »", () => {
  const r = fenetre30([...Array.from({ length: 24 }, (_, i) => ({ d: jour(24 - i), p: 197 })), { d: jour(0), p: 99 }]);
  assert.equal(r.complet, false); assert.equal(r.depuis, "2026-12-07"); assert.equal(Math.round(r.off * 100), 50);
});
test("suivi depuis 45 jours : la fenêtre de 30 jours est couverte", () => {
  const r = fenetre30([...Array.from({ length: 45 }, (_, i) => ({ d: jour(45 - i), p: i < 10 ? 150 : 199 })), { d: jour(0), p: 179 }]);
  assert.equal(r.complet, true); assert.equal(r.bas, 199); // le 150 € d'il y a plus de 30 jours ne compte pas
});
test("un point ancien puis un trou : trop peu de jours relevés dans la fenêtre, pas « 30 jours »", () => {
  assert.equal(fenetre30([{ d: jour(60), p: 300 }, { d: jour(3), p: 280 }, { d: jour(0), p: 250 }]).complet, false);
});
test("aucun relevé avant aujourd'hui : rien à comparer", () => { assert.equal(fenetre30([{ d: jour(0), p: 250 }]), null); assert.equal(fenetre30([]), null); });
test("baisse du jour : retour après une hausse, dit comme tel ; nouveau prix bas, sans mention", () => {
  assert.deepEqual(mouvement([{ d: jour(10), p: 399 }, { d: jour(2), p: 899 }, { d: jour(0), p: 399 }]), { from: 899, to: 399, deja: { d: jour(10), p: 399 } });
  assert.equal(mouvement([{ d: jour(10), p: 899 }, { d: jour(2), p: 899 }, { d: jour(0), p: 399 }]).deja, null);
  // Un prix aussi bas vieux de plus de 30 jours ne fait pas un « retour ».
  assert.equal(mouvement([{ d: jour(50), p: 399 }, { d: jour(2), p: 899 }, { d: jour(0), p: 399 }]).deja, null);
});
const H = (...l) => l.flatMap(([a, b, p]) => { const r = []; for (let t = Date.parse(a); t <= Date.parse(b); t += 864e5) r.push({ d: new Date(t).toISOString().slice(0, 10), p }); return r; });
test("soldes : la remise reste dite le dixième jour, contre le mois d'avant", () => {
  const r = avantSoldes(H(["2026-11-20", "2027-01-01", 999], ["2027-01-02", "2027-01-12", 579]), "2027-01-01");
  assert.deepEqual([r.prix, r.bas, r.complet, Math.round(r.off * 100)], [579, 999, true, 42]);
});
test("soldes : prix déjà soldé la veille, ou baisse de décembre", () => {
  assert.equal(avantSoldes(H(["2026-11-20", "2026-12-31", 149], ["2027-01-01", "2027-01-03", 119]), "2027-01-01").bas, 149);
  assert.equal(avantSoldes(H(["2026-11-20", "2026-12-29", 249], ["2026-12-30", "2027-01-01", 228], ["2027-01-02", "2027-01-02", 179]), "2027-01-01").bas, 228);
});
test("soldes : fiche née du prix noté la veille, autre magasin qui ne garde que les changements, rien avant", () => {
  assert.deepEqual((({ bas, complet }) => [bas, complet])(avantSoldes([{ d: "2027-01-01", p: 100 }, { d: "2027-01-02", p: 80 }], "2027-01-01")), [100, false]);
  assert.deepEqual((({ bas, complet }) => [bas, complet])(avantSoldes([{ d: "2026-11-10", p: 100 }, { d: "2026-12-20", p: 120 }, { d: "2027-01-02", p: 80 }], "2027-01-01", true)), [100, true]);
  assert.equal(avantSoldes([{ d: "2027-01-02", p: 80 }], "2027-01-01"), null);
  assert.equal(avantSoldes(H(["2026-11-20", "2026-12-20", 99]), "2027-01-01"), null);
});
