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
