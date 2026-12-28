// Le type devant le nom (config/types-produit.mjs) : seulement quand le nom ne dit pas déjà ce que c'est.
import test from "node:test";
import assert from "node:assert/strict";
import { enListe, typeDe } from "../config/types-produit.mjs";
import { CATEGORIES } from "../config/categories.mjs";
import fs from "node:fs";
test("marque + référence : le type est écrit", () => {
  assert.equal(typeDe("Smeg COF01BLEU", "fours"), "Four");
  assert.equal(typeDe("Smeg DCF02BLEU", "cafetieres"), "Cafetière");
  assert.equal(typeDe("Philips HD7461/00", "cafetieres"), "Cafetière");
});
test("le nom le dit déjà, est bavard, ou le rayon mélange plusieurs objets : rien", () => {
  assert.equal(typeDe("Four Bosch Série 4 HBA534BS3", "fours"), "");
  assert.equal(typeDe("Russell Hobbs Retro Ribbon bouilloire 1,7 L", "bouilloires"), "");
  assert.equal(typeDe("KESSER Loops Landau 3 en 1 avec nacelle", "robots-patissiers"), "");
  assert.equal(typeDe("Synology DS124", "stockage"), "");
  assert.equal(typeDe("Smeg COF01BLEU", undefined), "");
});
test("chaque rayon de la table existe", () => {
  const r = new Set(CATEGORIES.map((c) => c.slug)), l = [...fs.readFileSync(new URL("../config/types-produit.mjs", import.meta.url), "utf8").matchAll(/^ {2}\["([^"]+)", "/gm)].map((m) => m[1]);
  assert.ok(l.length > 30); for (const s of l) assert.ok(r.has(s), s);
});
test("liste : la référence disparaît, le nom dit ce que c'est", () => {
  const l = (n, r, m = true) => { const e = enListe(n, r, m); return `${e.type} ${e.nom}`.trim(); };
  assert.equal(l("Smeg COF01BLEU", "fours"), "Four Smeg");
  assert.equal(l("Smeg COF01BLEU", "fours", false), "Four Smeg"); // même dans son rayon : jamais la marque seule
  assert.equal(l("Bosch Serie 6 WGG244 Active Water", "lave-linge", false), "Bosch Serie 6 Active Water"); // dans son rayon, un nom encore parlant ne répète pas le type
  assert.equal(l("Wiggo WO-B608(G), Four à air chaud, Grijs", "fours"), "Wiggo, Four à air chaud, Grijs");
  assert.equal(l("Miele KM 7363 FL", "taques"), "Taque de cuisson Miele");
  assert.equal(l("Bosch, HBA571BB3, Série 4, Four encastrable", "fours"), "Bosch, Série 4, Four encastrable");
  assert.equal(l("Samsung RF48A400EB4, Pose libre, Noir", "refrigerateurs"), "Réfrigérateur Samsung, Pose libre, Noir");
});
test("liste : ce qui n'est pas une référence reste", () => {
  for (const [n, r] of [["Nutribullet Turbo 1000W Black", "blenders"], ["Philips Airfryer XL 3000 Serie", "friteuses-air"], ["Dyson V16 Piston", "aspirateurs-balais"], ["HP 302XL Black", "cartouches-encre"], ["Epson EcoTank ET-2870", "imprimantes"], ["Apple iPhone 17", "smartphones"]]) assert.equal(enListe(n, r).nom, n);
});
