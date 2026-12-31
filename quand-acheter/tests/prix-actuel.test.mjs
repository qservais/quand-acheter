// Prix actuel d'une fiche (src/lib/prix-actuel.ts) : le même pour la jauge, la phrase d'introduction, l'en-tête du graphique (R4)
// et l'avis quand le prix bol arrive en direct (R3).
import { test } from "node:test";
import assert from "node:assert/strict";
import { avecBol, prixActuel } from "../src/lib/prix-actuel.ts";
import { phrase, rejuger, verdict } from "../src/lib/score.ts";

const jour = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
const coolblue = { p: 830, name: "Coolblue", date: jour(0) };

test("R4 : le moins cher en stock, tous magasins, même si le magasin de la fiche est plus cher ou indisponible (Galaxy S25)", () => {
  const list = [{ price: 589, name: "Gomibo", date: jour(0), stock: true }, { price: 610, name: "Bol", date: jour(0), stock: true }, { price: 830, name: "Coolblue", date: jour(0), stock: false, own: true }];
  assert.deepEqual(prixActuel(list, coolblue), { p: 589, name: "Gomibo", date: jour(0), stock: true, own: false });
});
test("R4 : le magasin de la fiche quand il est le moins cher ; sans stock nulle part, son dernier prix", () => {
  assert.equal(prixActuel([{ price: 829, name: "Coolblue", date: jour(0), stock: true, own: true }, { price: 849, name: "Bol", date: jour(0), stock: true }], coolblue).own, true);
  assert.deepEqual(prixActuel([{ price: 799, name: "Bol", date: jour(0), stock: false }], coolblue), { ...coolblue, stock: false, own: true });
  assert.deepEqual(prixActuel([], coolblue), { ...coolblue, stock: false, own: true });
});
test("R3 : bol en direct ne devient le prix actuel que moins cher, ou seul en stock", () => {
  const a = { p: 589, name: "Gomibo", date: jour(0), stock: true, own: false };
  assert.equal(avecBol(a, { prix: 599, nom: "Bol" }, jour(0)), a);
  assert.equal(avecBol(a, null, jour(0)), a);
  assert.deepEqual(avecBol(a, { prix: 549, nom: "Bol" }, jour(0)), { p: 549, name: "Bol", date: jour(0), stock: true, own: false });
  assert.equal(avecBol({ ...a, stock: false, p: 875 }, { prix: 989, nom: "Bol" }, jour(0)).p, 989);
});

// 60 jours de relevés chez Coolblue, entre 799 et 949 €, en rupture aujourd'hui.
const h = Array.from({ length: 60 }, (_, i) => ({ d: jour(59 - i), p: i < 20 ? 799 : i < 40 ? 949 : 875, s: i < 59 ? 1 : 0 }));
const cat = { bestMonths: [11], name: "Consoles" };
test("R3 : PS5 Pro indisponible partout, bol à 489 € : l'avis juge le prix bol (plus « Indisponible »)", () => {
  const v = { ...verdict(h, cat), label: "Indisponible", tone: "none", reason: "Le marchand n’en a plus en stock.", fakePromo: false };
  const j = { v, h, cat, mag: "Coolblue", actuel: { p: 875, name: "Coolblue", date: jour(0), stock: false, own: true } };
  const w = rejuger(j, { prix: 489, nom: "Bol (vendeur tiers)" });
  assert.equal(w.label, "Moins cher ailleurs");
  assert.match(w.reason, /489,00.€ chez Bol \(vendeur tiers\), sous le plus bas relevé chez Coolblue/);
  assert.equal(rejuger(j, null), v);
});
test("R3 : bol plus cher que le prix actuel : l'avis ne change pas", () => {
  const v = verdict(h, cat, { price: 589, name: "Gomibo", mag: "Coolblue" });
  const j = { v, h, cat, mag: "Coolblue", actuel: { p: 589, name: "Gomibo", date: jour(0), stock: true, own: false } };
  assert.equal(rejuger(j, { prix: 600, nom: "Bol" }), v);
});
test("R3 : suivi de moins de 14 jours : « Moins cher ailleurs » chez Bol, ou l'avis attend quand bol contredit « Meilleur prix »", () => {
  const court = h.slice(-10).map((x) => ({ ...x, s: 1 })), v = { ...verdict(court, cat), label: "Meilleur prix", tone: "good", reason: "5 % de moins que chez Gomibo (920,00 €)." };
  const j = { v, h: court, cat, mag: "Coolblue", actuel: { p: 875, name: "Coolblue", date: jour(0), stock: true, own: true } };
  assert.equal(rejuger(j, { prix: 800, nom: "Bol" }).label, "Moins cher ailleurs");
  const w = rejuger(j, { prix: 860, nom: "Bol" });
  assert.equal(w.label, "Suivi récent"); assert.match(w.reason, /^Avis dans \d+ jours?\.$/);
});
test("phrase de l'avis : première phrase, ou raison et bons mois pendant le suivi récent", () => {
  assert.equal(phrase({ label: "Attendre", reason: "Le prix est 9 % au-dessus. Pour les consoles…" }, "Bons mois : novembre."), "Le prix est 9 % au-dessus.");
  assert.equal(phrase({ label: "Suivi récent", reason: "Avis dans 3 jours." }, "Bons mois : novembre."), "Avis dans 3 jours. Bons mois : novembre.");
});
