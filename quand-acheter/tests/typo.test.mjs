// Ponctuation française au rendu (src/lib/typo.ts).
import { test } from "node:test";
import assert from "node:assert/strict";
import { fine } from "../src/lib/typo.ts";

test("espace fine insécable devant ? ! ; et insécable devant :", () => {
  assert.equal(fine("Quand acheter une TV ? Prix par taille d’écran"), "Quand acheter une TV ? Prix par taille d’écran");
  assert.equal(fine("Soldes d’hiver : du 2 au 31 janvier ; vite !"), "Soldes d’hiver : du 2 au 31 janvier ; vite !");
  assert.equal(fine("Le prix « avant » affiché"), "Le prix « avant » affiché");
});

test("sans effet sur le néerlandais ni sur les heures et adresses", () => {
  for (const t of ["Wanneer een tv kopen? Prijs per schermformaat", "à 10:30", "https://quandacheter.com/fr/", "a :"]) assert.equal(fine(t), t.replace(/(\S) :/g, "$1 :"));
});

test("montants : séparateur des milliers et espace insécable avant €", () => {
  assert.equal(fine("Moins de 1000 €"), "Moins de 1 000 €");
  assert.equal(fine("de 12500 € à 1500,50 €"), "de 12 500 € à 1 500,50 €");
  assert.equal(fine("Moins de 500 €"), "Moins de 500 €");
  assert.equal(fine("1 234,56 €"), "1 234,56 €"); // déjà formaté (Intl fr-BE)
  assert.equal(fine("En 2026, 12345 visites"), "En 2026, 12345 visites"); // pas un montant
});
