// src/lib/axes.ts : lecture des noms, et modèles au nom identique réunis sous une carte. Cas réels du 1/01/2027.
import { test } from "node:test";
import assert from "node:assert/strict";
import { chiffres, cle, jumelles, lire, unirCouleurs } from "../src/lib/axes.ts";
const k = (n, c) => cle(c, "apple", lire(n, c));
test("cas connus : couleurs et stockages lus, modèles voisins séparés", () => {
  const S = "smartphones";
  assert.equal(k("Apple iPhone 17 256 Go Sage", S), k("Apple iPhone 17 512 Go Noir", S));
  assert.notEqual(k("Apple iPhone 17 Pro 256 Go Argent", S), k("Apple iPhone 17 Pro Max 256 Go Argent", S));
  assert.notEqual(k("Apple iPhone 17 256 Go Noir", S), k("Apple iPhone 16 256 Go Noir", S));
  assert.equal(lire("Apple iPhone 17 Pro 256 Go Orange Cosmique", S).axes.Couleur, "Orange cosmique");
  assert.equal(lire("Xiaomi 17 512GB Zwart", S).axes.Stockage, "512 Go");
  assert.equal(lire("Apple MacBook Air 13 Pouces 16 Go/512 Go Minuit QWERTY", "ordinateurs-portables").axes.Clavier, "QWERTY");
});
test("même nom complet : une seule carte, sauf nom trop vague ou prix sans rapport", () => {
  const f = (name, price, merchant = "bol") => ({ name, price, merchant });
  const V = "VONROC Perceuse-visseuse sans fil 20V, 19 positions de vis + position de";
  assert.equal(jumelles([f(V, 59.95), f(V, 69.95)]), true);
  assert.equal(jumelles([f(V, 37.95), f(V, 69.95)]), false); // une et deux batteries
  assert.equal(jumelles([f(V, 37.95), f(V, 169.95)]), false);
  assert.equal(jumelles([f("Bureau", 74.99), f("Bureau", 74.99)]), false);
  assert.equal(jumelles([f("Casio Classic Collection", 40), f("Casio Classic Collection", 49.9)]), false);
  // Deux magasins, même référence sous deux codes-barres.
  assert.equal(jumelles([f("AEG TSK5O881DF", 658), f("AEG TSK5O881DF", 614, "coolblue")]), true);
  assert.equal(jumelles([f("Lego Technic", 50), f("Lego Technic", 60, "coolblue")]), false);
});
test("couleurs des marchands : anglais, nuances et suffixes lus, pas de modèle à part", () => {
  const S = "smartphones", c = (n, k = S) => lire(n, k).axes.Couleur;
  assert.equal(k("APPLE IPHONE 17 256GB BLACK PXM", S), k("Apple iPhone 17 256 Go Blanc", S)); assert.equal(c("APPLE IPHONE 17 256GB BLACK PXM"), "Noir");
  assert.equal(k("APPLE IPAD PRO 11 M5 (2025) 1 TO ARGENT | CELLULAR", "tablettes"), k("APPLE IPAD PRO 11 M5 (2025) 2 TO NOIR SIDERAL", "tablettes"));
  assert.equal(c("Apple iPhone 17 256 Go Sage"), c("APPLE IPHONE 17 256GO SAUGE"));
  assert.equal(c("Apple Watch Series 11 46 mm Noir de Jais", "montres-connectees"), "Noir de jais");
  assert.equal(k("SAMSUNG GALAXY S26 ULTRA 5G 512GB COBALT VIOLET", S), k("Samsung Galaxy S26 Ultra 256 Go Noir 5G", S));
  assert.equal(k("Apple iPhone 16 Pro, 128GB, Desert Titanium", S), k("Apple iPhone 16 Pro, 128GB, Noir Titane", S)); assert.equal(k("Apple iPhone 17 256GB Mistblauw", S), k("Apple iPhone 17 256GB Noir", S));
  assert.equal(k("Apple iPhone 17 Pro 512GB Kosmisch Orange", S), k("Apple iPhone 17 Pro 256GB Zwart", S)); assert.equal(k("Xiaomi 17 512GB Donker Zwart", S), k("Xiaomi 17 512GB Zwart", S));
  // Ce qui n'est pas une couleur reste dans le modèle.
  for (const [a, b] of [["Samsung Galaxy A57 128GB Gris 5G Enterprise Edition", "Samsung Galaxy A57 128GB Gris 5G"], ["Google Pixel 10 Pro XL 256 Go Gris 5G", "Google Pixel 10 Pro 256 Go Gris 5G"]]) assert.notEqual(k(a, S), k(b, S));
  assert.equal(lire("Brother LC-3217 Cartouche Cyan", "cartouches-encre").axes.Couleur, undefined);
});
test("« Orange » et « Orange cosmique » d'un même téléphone : un seul choix, sauf si un magasin vend les deux", () => {
  assert.deepEqual(unirCouleurs([["Orange", "bol"], ["Orange cosmique", "coolblue"], ["Argent", "bol"]]), { Orange: "Orange cosmique" });
  assert.deepEqual(unirCouleurs([["Oranje", "coolblue"], ["Cosmic oranje", "bol"]]), { Oranje: "Cosmic oranje" });
  assert.equal(k("Apple iPhone 17 Pro Max, 512GB, Cosmic Orange", "smartphones"), k("Apple iPhone 17 Pro Max 256GB Noir", "smartphones"));
  assert.deepEqual(unirCouleurs([["Bleu", "bol"], ["Bleu foncé", "bol"]]), {});
  assert.deepEqual(unirCouleurs([["Bleu", "bol"], ["Bleu foncé", "coolblue"], ["Bleu clair", "coolblue"]]), {});
});
test("nom bol coupé : l'adresse de la page dit la capacité, la taille ou le nombre de batteries", () => {
  const u = (x) => `https://www.bol.com/be/fr/p/${x}/9300000123456789/`;
  assert.notEqual(chiffres(u("xedor-base-cle-usb-1120-mbps-32-gb")), chiffres(u("xedor-base-cle-usb-1120-mbps-1-to")));
  assert.notEqual(chiffres(u("dreamstar-matelas-11-cm-h2")), chiffres(u("dreamstar-matelas-21-cm-h2")));
  assert.equal(chiffres(u("jaxy-sac-45-cm-rouge")), chiffres(u("jaxy-sac-45-cm-noir")));
  assert.equal(chiffres("https://www.coolblue.be/fr/produit/969425/x.html"), "");
});
test("« + » collé au nom : un modèle à part (Galaxy S26 et S26+ partageaient une carte le 1/01/2027)", () => {
  const S = "smartphones";
  assert.notEqual(k("Samsung Galaxy S26+, 256GB, Cobalt Violet", S), k("Samsung Galaxy S26, 256GB, Cobalt Violet", S));
  assert.notEqual(k("Fairphone 6+ 256 Go Bleu 5G", S), k("Fairphone 6 256 Go Noir 5G", S));
  assert.equal(k("Samsung Galaxy S26+, 256GB, Cobalt Violet", S), k("Samsung Galaxy S26+ 512 Go Noir 5G", S));
  assert.notEqual(k("Samsung Galaxy Tab A11+ 5G, 128 GB, Argent", "tablettes"), k("Samsung Galaxy Tab A11 8,7 Pouces 128 Go Wifi Argent", "tablettes"));
});
test("« S26 Plus » et « S26+ » : le même téléphone (deux cartes en Belgique le 2/01/2027)", () => {
  const S = "smartphones";
  assert.equal(k("Samsung Galaxy S26 Plus 256 Go Blanc 5G", S), k("Samsung Galaxy S26+, 256GB, Cobalt Violet", S));
  assert.equal(k("Samsung Galaxy S26+, Téléphone mobile, 6,7 pouces, 256 GB 12 GB RAM", S), k("Samsung Galaxy S26 Plus 256 Go Blanc 5G", S));
  assert.equal(k("Samsung Galaxy S26 Plus 5G 12GB 512GB 6.7\" Violeta Cobalto", S), k("Samsung Galaxy S26 Plus 256 Go Blanc 5G", S));
  assert.equal(lire("Samsung Galaxy S26 Plus 5G 12GB 512GB 6.7\" Violeta Cobalto", S).axes.Stockage, "512 Go");
  assert.equal(k("Apple iPhone 16 Plus 128 Go Noir", S), k("Apple iPhone 16 Plus 256 Go Noir", S));
  assert.notEqual(k("Samsung Galaxy S26 Plus 256 Go Blanc 5G", S), k("Samsung Galaxy S26 256 Go Blanc 5G", S));
  assert.notEqual(k("Samsung Galaxy S26 Plus 256 Go Blanc 5G", S), k("Samsung Galaxy S26 Ultra 256 Go Blanc 5G", S));
  // Des caractéristiques sans nom de modèle : deux téléphones différents, jamais réunis.
  assert.notEqual(k("6.2'' FHD+ Dynamic AMOLED 2X, 8Go RAM, 256Go ROM, 50MP", S), k("6.7'' FHD+ Dynamic AMOLED 2X, 12Go RAM, 512Go ROM, 50MP", S));
});
test("duels et pages « Quand acheter » : « S26 Plus » et « S26+ » ont la même clé de modèle", async () => {
  await import("../scripts/charge-ts.mjs"); const { clesModeles } = await import("../src/lib/models.ts");
  const [a, b, c] = clesModeles(["Samsung Galaxy S26 Plus 256 Go Blanc 5G", "Samsung Galaxy S26+, 256GB, Cobalt Violet", "Samsung Galaxy S26 256 Go Noir 5G"].map((name) => ({ name, category: "smartphones", brand: "Samsung" })));
  assert.equal(a, b); assert.notEqual(a, c);
});
test("« Violeta Cobalto » et « Cobalt Violet » : une seule couleur proposée", () => {
  const c = (n) => lire(n, "smartphones").axes.Couleur;
  assert.equal(c("Samsung Galaxy S26 Plus 5G 12GB 512GB 6.7\" Violeta Cobalto"), c("Samsung Galaxy S26+, 256GB, Cobalt Violet"));
});
