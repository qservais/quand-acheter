// Noms de produits dans la langue du site (config/noms-nl.mjs, config/langues.mjs, scripts/noms-bol.mjs). Audit complet : node scripts/audit-langues.mjs
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import { motsFr } from "../config/noms-nl.mjs"; import { nomDe, slugDe } from "../config/langues.mjs"; import { audit } from "../scripts/audit-langues.mjs";
const nl = JSON.parse(readFileSync(new URL("../data/nl.json", import.meta.url), "utf8"));
test("restes de néerlandais dans un nom français", () => {
  assert.equal(motsFr("Aspirateur eau et Droog Monzana, 2200 W"), "Aspirateur eau et poussière Monzana, 2200 W");
  assert.equal(motsFr("Apple iPhone 17 256 Go Noir"), "Apple iPhone 17 256 Go Noir"); assert.equal(motsFr("LEGO Azul Edition"), "LEGO Azul Edition");
});
test("un nom néerlandais connu est gardé, et l'adresse figée avec lui", () => {
  const p = { id: "bol-1", merchant: "bol", category: "refrigerateurs", name: "Frigo Samsung", slug: "frigo-samsung-1", brand: "Samsung" }, db = { p: { "bol-1": ["Samsung koelkast 300 L", "be/nl/p/x/1/", "frigo-samsung-1"] }, r: {} };
  assert.match(nomDe(p, db), /koelkast/i); assert.equal(slugDe(p, db), "frigo-samsung-1");
});
test("chaque nom retrouvé après coup garde son adresse et reste marqué fermé à Google", () => {
  const l = Object.entries(nl.p).filter(([, v]) => v[3]); assert.ok(l.length > 5000);
  for (const [id, v] of l) { assert.ok(v[0] && v[0].length > 2, id); assert.ok(v[2], `${id} : adresse figée absente`); assert.match(v[3], /^[anbAN]$/, id); }
});
test("les noms à revoir restent rares sur tout le catalogue", () => {
  const { t, l } = audit(); // plafond large (2 %) : un relevé peut amener quelques noms nouveaux, pas une panne de traduction (11,5 % avant le 1/01/2027)
  for (const s of ["fr", "nl"]) assert.ok(l.filter((x) => x.site === s).length < t[s] * 0.02, `${s} : ${l.filter((x) => x.site === s).length} noms à revoir`);
});

test("unités et couleurs françaises restées dans un nom néerlandais", async () => {
  const { frNl } = await import("../config/noms-nl.mjs");
  assert.equal(frNl("Samsung Galaxy Z Fold7 5G, 512 Go, Jet de jais"), "Samsung Galaxy Z Fold7 5G, 512GB, Jetzwart"); assert.equal(frNl("Smeg Jaren 50 Rose"), "Smeg Jaren 50 Roze");
  for (const x of ["Lenovo Legion Go S, Ryzen Z2 Go", "Apple Watch Rose Gold", "2 to 4 Spelers"]) assert.equal(frNl(x), x);
});
test("nom crié en capitales : l'écriture habituelle revient, les sigles et les références restent", async () => {
  await import("../scripts/charge-ts.mjs"); const { casse } = await import("../src/lib/casse.ts");
  assert.equal(casse("APPLE IPHONE 17 PRO 256 GO NOIR"), "Apple iPhone 17 Pro 256 Go Noir");
  assert.equal(casse("APPLE IPAD AIR M4 (2026) 1TO"), "Apple iPad Air M4 (2026) 1To");
  assert.equal(casse("APPLE iPad Mini (2026)"), "Apple iPad Mini (2026)"); assert.equal(casse("Lacie Rugged Usb-c 5TB"), "Lacie Rugged USB-C 5TB");
  assert.equal(casse("APPLE IPAD PRO 11 NOIR SIDERAL | VERRE NANO-TEXTURÉ"), "Apple iPad Pro 11 Noir Sidéral | verre nano-texturé");
  assert.equal(casse("APPLE, iPad Pro M5, 11 inch"), "Apple, iPad Pro M5, 11 inch"); assert.equal(casse("Samsung Led 98\" U9070H"), "Samsung LED 98\" U9070H");
  assert.equal(casse("ACER ASPIRE INTEL CELERON"), "Acer Aspire Intel Celeron"); // perdu quand la table a été refaite sur des noms déjà corrigés
  assert.equal(casse("SMEG KATE600CEX"), "Smeg KATE600CEX");
  for (const t of ["ASUS ROG Strix XG27UCMG", "LG OLED AI ROG", "Smeg LVFABBL3", "LG OLED evo C5"]) assert.equal(casse(t), t);
});
test("caractéristiques : « 16 Go RAM » reste en un morceau", async () => {
  await import("../scripts/charge-ts.mjs"); const { split } = await import("../src/lib/title.ts");
  assert.deepEqual(split("Acer Aspire 17, ordinateur portable, 32 Go RAM, 1 To SSD", "Acer").specs, ["32 Go RAM", "1 To SSD"]);
  assert.deepEqual(split("Acer XC-1715, desktop, 16 GB DDR4-SDRAM, 512 GB SSD", "Acer").specs, ["16 GB DDR4-SDRAM", "512 GB SSD"]);
  assert.deepEqual(split("Apple iPhone 17 256 Go Noir", "Apple").specs, ["256 Go", "Noir"]);
});
test("noms : sigle LED, capitales entre parenthèses, mots traduits à la lettre par bol", async () => {
  await import("../scripts/charge-ts.mjs"); const { casse } = await import("../src/lib/casse.ts"), { motsFr } = await import("../config/noms-nl.mjs");
  assert.equal(casse("Sony Bravia 3 55\" 4K Led (2025)"), "Sony Bravia 3 55\" 4K LED (2025)");
  for (const t of ["Led Zeppelin IV", "Led-masker", "Masque (LVFABBL3)"]) assert.equal(casse(t), t);
  assert.equal(casse("DJI Neo 2 Fly More Combo (RADIOCOMMANDE RC-N3)"), "DJI Neo 2 Fly More Combo (Radiocommande RC-N3)");
  assert.equal(motsFr("Trust GXT 833W Thado, Clavier Gaming, TKL (tenkeyless), Siècle des Lumières"), "Trust GXT 833W Thado, Clavier Gaming, TKL (tenkeyless), Éclairage");
  assert.equal(motsFr("Bureau de Gaming avec Siècle des Lumières LED"), "Bureau de Gaming avec éclairage LED");
  assert.equal(motsFr("Banque d'alimentation Anker Prime"), "Batterie externe Anker Prime");
});
