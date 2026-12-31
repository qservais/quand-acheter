// Avis « acheter maintenant ? » (src/lib/score.ts) et nettoyage des noms (config/noms-nl.mjs).
// node --test tests/ (Node 22.18+ lit le TypeScript sans option).
import { test } from "node:test";
import assert from "node:assert/strict";
import { sansSuivi, verdict } from "../src/lib/score.ts";
import { couleursFr, propre } from "../config/noms-nl.mjs";

const jour = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
// 14 jours de relevés à 929 €, précédés de deux anciens prix d'archives (809 € il y a 300 jours, 1 019 € il y a 65 jours).
const iphone = [{ d: jour(300), p: 809, s: 1, a: 1 }, { d: jour(65), p: 1019, s: 1, a: 1 }, ...Array.from({ length: 14 }, (_, i) => ({ d: jour(13 - i), p: 929, s: 1 }))];
const tv = { bestMonths: [1], name: "Smartphones" };

test("les archives comptent : pas de « au plus bas depuis 14 jours » sous un plus bas plus ancien", () => {
  const v = verdict(iphone, tv);
  assert.equal(v.minAll, 809);
  assert.ok(v.days >= 14 && v.days <= 15); // durée de nos relevés seulement, pas des archives
  assert.notEqual(v.label, "Bon moment");
  assert.doesNotMatch(v.reason, /jours de suivi/);
});

test("au plus bas, archives comprises : la date du début de l'historique", () => {
  const h = [{ d: jour(300), p: 1019, s: 1, a: 1 }, ...Array.from({ length: 14 }, (_, i) => ({ d: jour(13 - i), p: i < 10 ? 950 : 899, s: 1 }))];
  const v = verdict(h, tv);
  assert.equal(v.label, "Bon moment");
  assert.match(v.reason, /^Prix actuel au plus bas depuis le début du suivi \(\p{L}+ \d{4}\)\.$/u);
});

test("sans archives, la durée de suivi reste citée", () => {
  const h = Array.from({ length: 14 }, (_, i) => ({ d: jour(13 - i), p: i < 10 ? 950 : 899, s: 1 }));
  const v = verdict(h, tv);
  assert.equal(v.reason, `Prix actuel au plus bas depuis ${v.days} jours de suivi.`);
});

test("offre moins chère ailleurs : l'avis juge ce prix et nomme le magasin", () => {
  const v = verdict(iphone, tv, { price: 829, name: "Bol", mag: "Coolblue" });
  assert.equal(v.label, "Prix normal");
  assert.match(v.reason, /^829,00\s€ chez Bol, proche du plus bas relevé chez Coolblue \(2 % au-dessus\)\.$/);
  assert.equal(v.current, 929); // le prix du magasin de la fiche reste celui des calculs d'historique
  assert.equal(v.fakePromo, false);
});

test("magasin de la fiche en rupture, autre magasin sous son plus bas : écart entre magasins, pas « Bon moment »", () => {
  const h = [{ d: jour(300), p: 799, s: 1, a: 1 }, ...Array.from({ length: 14 }, (_, i) => ({ d: jour(13 - i), p: i < 7 ? 790 : 830, s: i < 7 ? 1 : 0 }))];
  const v = verdict(h, tv, { price: 589, name: "Gomibo", mag: "Coolblue" });
  assert.equal(v.label, "Moins cher ailleurs"); assert.equal(v.tone, "ok");
  assert.match(v.reason, /^589,00\s€ chez Gomibo, sous le plus bas relevé chez Coolblue \(790,00\s€\)\.$/);
});

test("suivi de moins de 14 jours : pas d'avis, même avec des archives", () => {
  const h = [{ d: jour(300), p: 809, s: 1, a: 1 }, ...Array.from({ length: 5 }, (_, i) => ({ d: jour(4 - i), p: 929, s: 1 }))];
  assert.equal(verdict(h, tv).label, "Suivi récent");
});

test("propre : ponctuation de tête retirée, majuscule rendue", () => {
  assert.equal(propre("- bosch, B1EMC812S8"), "Bosch, B1EMC812S8");
  assert.equal(propre("- Nettoyant pour le visage, Soins"), "Nettoyant pour le visage, Soins");
  assert.equal(propre("iPhone 16 128 Go"), "iPhone 16 128 Go");
  assert.equal(propre("-20 % sur tout"), "-20 % sur tout"); // un tiret collé n'est pas de la ponctuation
  assert.equal(propre("eufy Clean X10"), "eufy Clean X10"); // minuscule voulue par la marque : inchangée
});

test("couleursFr : couleurs néerlandaises des titres bol, mot entier seulement", () => {
  assert.equal(couleursFr("JAXY Sac de Transport pour Chien, Taille S, Zwart"), "JAXY Sac de Transport pour Chien, Taille S, Noir");
  assert.equal(couleursFr("Alcatel F890 Voice Duo zwart Téléphone"), "Alcatel F890 Voice Duo noir Téléphone");
  assert.equal(couleursFr("Module EXP50 Zwart, Grijs"), "Module EXP50 Noir, Gris");
  assert.equal(couleursFr("Witcher 3 Rozenblad"), "Witcher 3 Rozenblad");
});

test("un débit « 448 Go/s » n'est pas coupé en capacité, et une coupe ne laisse pas un nombre sans unité", async () => {
  const { split, brief } = await import("../src/lib/title.ts");
  const ps5 = "Sony Playstation 5 Slim, Noir, Blanc, 16384 Mo, GDDR6, 448 Go/s, AMD";
  assert.ok(!split(ps5, "Sony").specs.includes("/s"));
  assert.match(split(ps5, "Sony").base, /448 Go\/s/);
  assert.deepEqual(split("Apple iPhone 16 128 Go Noir", "Apple"), { base: "iPhone 16", specs: ["128 Go", "Noir"] });
  assert.equal(brief(`Pack ${ps5}`, 64), "Pack Sony Playstation 5 Slim, Noir, Blanc, 16384 Mo, GDDR6");
});

test("virguleTete : la virgule après le premier mot d'un titre bol part, les autres restent", async () => {
  const { virguleTete } = await import("../config/noms-nl.mjs");
  assert.equal(propre(virguleTete("- bosch, B1EMC812S8")), "Bosch B1EMC812S8");
  assert.equal(virguleTete("Aurzen, Boom Air, Smart Beamer"), "Aurzen Boom Air, Smart Beamer");
  assert.equal(virguleTete("Krups Nespresso Essenza Mini XN1108, Machine à café"), "Krups Nespresso Essenza Mini XN1108, Machine à café");
});

test("magasin de la fiche muet : l'avis suit le prix affiché, en stock ailleurs ou nulle part", () => {
  const v = { ...verdict(iphone, tv), label: "Plus suivi", tone: "none", reason: "" }, a = { p: 499.99, name: "Bol", stock: true };
  const ici = sansSuivi(v, "Coolblue", a, "29 décembre 2026"), rien = sansSuivi(v, "Coolblue", { p: 750, name: "Coolblue", stock: false }, "11 décembre 2026");
  assert.equal(ici.label, "Encore en stock");
  assert.match(ici.reason, /^Bol le vend 499,99\s€\. Coolblue/);
  assert.equal(rien.label, "Pas de prix du jour");
  assert.match(rien.reason, /750,00\s€ chez Coolblue, le 11 décembre 2026/);
  assert.equal(ici.tone, "none"); // aucun jugement : pas de feu vert sans relevé
  assert.deepEqual(sansSuivi(verdict(iphone, tv), "Coolblue", a, ""), verdict(iphone, tv));
});

test("pack PS5 (31/12/2026) : 649,99 € chez DreamLand face à un historique Bol de 999 à 1 359 € n'est pas un « Bon moment »", () => {
  const h = Array.from({ length: 23 }, (_, i) => ({ d: jour(22 - i), p: i < 5 ? 999 : i < 12 ? 1359 : 1239, s: 1 }));
  const v = verdict(h, { bestMonths: [11, 12], name: "Consoles" }, { price: 649.99, name: "DreamLand", mag: "Bol" });
  assert.equal(v.label, "Moins cher ailleurs"); assert.equal(v.tone, "ok");
  assert.match(v.reason, /^649,99\s€ chez DreamLand, sous le plus bas relevé chez Bol \(999,00\s€\)\.$/);
  // Au niveau du plus bas du magasin de la fiche (1 % près) : l'avis temporel reste possible.
  assert.equal(verdict(h, undefined, { price: 999, name: "Coolblue", mag: "Bol" }).label, "Bon moment");
});
