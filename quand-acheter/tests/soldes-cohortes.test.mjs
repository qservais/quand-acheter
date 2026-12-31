// Soldes : « 30 jours » ne se dit que d'un historique qui couvre la fenêtre. Baisses du jour : un retour après une hausse n'est pas un nouveau prix bas.
// Règles de src/lib/prix-regles.ts, sur des historiques écrits à la main (aucun prix du site codé en dur dans le code).
import { test } from "node:test";
import assert from "node:assert/strict";
import { fenetre30, mouvement } from "../src/lib/prix-regles.ts";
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
