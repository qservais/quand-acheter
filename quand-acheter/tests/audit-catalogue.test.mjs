// scripts/audit-catalogue.mjs : clé de contrôle des codes-barres, entonnoir aux états exclusifs, alertes par segment. Données fabriquées.
import { test } from "node:test";
import assert from "node:assert/strict";
import { alertes, entonnoir } from "../scripts/audit-catalogue.mjs";
import { MERCHANTS } from "../config/merchants.mjs";
import { contredit, trier } from "../scripts/tri-catalogue.mjs";
test("entonnoir : chaque ligne du flux compte une fois et une seule", () => {
  const m = MERCHANTS.find((x) => x.id === "coolblue"), u = (n) => `https://www.coolblue.be/fr/produit/${n}/x.html`;
  const cat = { c: { [m.awin]: [["8806097998587", "AEG OSK5O10ES", "AEG", 700, u(1111), "i", "frigos", 1], ["1", "Coque", "X", 20, u(2222), "i", "coques de téléphone", 1], ["2", "AEG X", "AEG", 700, u(3333), "i", "frigos", 0]] } };
  const e = entonnoir(cat, { fiches: new Map(), pris: new Map(), rejet: new Set() });
  assert.equal(e.reduce((n, x) => n + x.lignes, 0), 3);
  assert.deepEqual(e.map((x) => [x.etat, x.rayon, x.lignes]).sort(), [["candidat", "refrigerateurs", 1], ["hors-rayon", "", 1], ["rupture", "", 1]]);
});
test("offre contredite par le nom : stockage ou diagonale différents pour un même code-barres", () => {
  assert.equal(contredit("Apple iPhone 17 256 Go Noir", "APPLE IPHONE 17 512GB NOIR"), "stockage 256 / 512");
  assert.equal(contredit('Philips 55OLED761/12, 55 pouces', 'Philips Ambilight 65" OLED761'), "écran 55 / 65");
  assert.equal(contredit("Xiaomi 17 12 Go 512 Go", "XIAOMI 17 12Go + 512Go"), null); assert.equal(contredit("Samsung Galaxy Buds4", "Galaxy Buds 4 Black"), null);
  assert.equal(contredit("SSD 1 To", "SSD 1000 GB"), null);
  assert.equal(contredit("Motorola edge 70 fusion, 8/258GB", "MOTOROLA EDGE 70 FUSION 8/256GB"), null); assert.equal(contredit("SanDisk 1,5TB", "sandisk 1.5 tb"), null);
  assert.match(contredit("HP Pack de 2 cartouches d'encre noire/3 couleurs authentiques 302", "HP pack de 2 cartouches d'encre 304 Combo pack"), /cartouche 302 \/ 304/); assert.equal(contredit("HP 305XL cartouche noir", "HP cartouche 305 XL"), null);
  // Cas réel : OPPO A6 128 Go chez Coolblue, 256 Go chez Vanden Borre, même code-barres. Le prix n'est pas comparé.
  const m = MERCHANTS.find((x) => x.id === "vandenborre"), fiches = new Map([["coolblue-976340", { name: "OPPO A6 128 Go Noir 5G" }]]), pris = new Map([["6932169396639", "coolblue-976340"]]);
  const t = (nom) => trier(m, ["6932169396639", nom, "OPPO", 229, "https://www.vandenborre.be/fr/smartphone/oppo-a6", "i", "", 1], { fiches, pris, rejet: new Set() }).etat;
  assert.equal(t("OPPO A6 5G 6/256GB SAPPHIRE BLACK"), "autre-version"); assert.equal(t("OPPO A6 5G 4/128GB SAPPHIRE BLACK"), "offre");
});
test("alertes par marchand et rayon : une chute dans un segment se voit même si le total tient", () => {
  const avant = { "be|coolblue|tablettes": 100, "be|coolblue|frigos": 1000, "be|coolblue|gps": 5 }, apres = { "be|coolblue|tablettes": 60, "be|coolblue|frigos": 1040, "be|coolblue|gps": 1 };
  assert.deepEqual(alertes(avant, apres), [{ segment: "be|coolblue|tablettes", avant: 100, apres: 60, perte: 40 }]); // moins de 20 fiches : pas d'alerte
});
