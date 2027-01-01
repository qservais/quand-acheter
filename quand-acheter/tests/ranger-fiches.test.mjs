// scripts/ranger-fiches.mjs sur des données fabriquées : la catégorie du marchand ou config/rangement.mjs déplace une fiche sans toucher à son adresse
// ni à son historique ; un accessoire part, son adresse mène à son rayon.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { MERCHANTS } from "../config/merchants.mjs";
import { CATEGORIES } from "../config/categories.mjs";
import { RANGEMENT } from "../config/rangement.mjs";
const SCRIPT = new URL("../scripts/ranger-fiches.mjs", import.meta.url).pathname, awin = MERCHANTS.find((m) => m.id === "coolblue").awin;
test("config/rangement.mjs : seulement des rayons du site", () => { const S = new Set(CATEGORIES.map((c) => c.slug)); for (const [id, k] of Object.entries(RANGEMENT)) assert.ok(k === null || S.has(k), `${id} -> ${k}`); });
test("fiches rangées, accessoires retirés avec redirection, second passage sans effet", () => {
  const racine = fs.mkdtempSync(path.join(os.tmpdir(), "qa-rang-")), data = path.join(racine, "data"), flux = path.join(racine, "flux");
  for (const d of [path.join(data, "products"), path.join(racine, "worker"), flux]) fs.mkdirSync(d, { recursive: true });
  const url = (n) => `https://www.coolblue.be/fr/produit/${n}/x.html`, h = [{ d: "2026-12-01", p: 90, s: 1 }, { d: "2026-12-30", p: 84, s: 1 }];
  const fiche = (id, category, name) => fs.writeFileSync(path.join(data, "products", `${id}.json`), JSON.stringify({ id, slug: `produit-${id}`, merchant: "coolblue", url: url(id.split("-")[1]), category, name, gtin: null, history: h, lastSeen: "2026-12-30" }));
  fiche("coolblue-834911", "ecouteurs-casques", "Logitech G PRO X Casque Gamer"); // d'après la catégorie du marchand
  fiche("coolblue-917061", "tablettes", "Apple Magic Keyboard Folio iPad"); // d'après config/rangement.mjs
  fiche("coolblue-894008", "televiseurs", "Vogel's Comfort 3465 OLED"); // accessoire
  fiche("bol-0195950644784", "smartphones", "iPhone 17 256 Go Sage"); fiche("coolblue-969425", "smartphones", "Apple iPhone 17 256 Go Vert"); // retirée au profit de son remplaçant
  // Le remplaçant reprend l'adresse de la fiche retirée : pas de redirection vers elle-même.
  for (const [id, merchant] of [["bol-8720249811671", "bol"], ["vandenborre-8720249811671", "vandenborre"]]) fs.writeFileSync(path.join(data, "products", `${id}.json`), JSON.stringify({ id, slug: "batterie-9811671", merchant, url: "u", category: "powerbanks", name: "Batterie", gtin: "8720249811671", history: h, lastSeen: "2026-12-30" }));
  const u = path.join(data, "products", "coolblue-834911.json"); fs.writeFileSync(u, fs.readFileSync(u, "utf8").replace(`"gtin":null`, `"gtin":"205702018063705371"`));
  fiche("coolblue-4", "frigos-inconnu", "Hors du catalogue");
  for (const [f, v] of Object.entries({ offers: { seen: {}, map: {}, offers: { "coolblue-894008": { bol: {} } } }, anciens: {}, archives: { vu: {} }, bol: {}, nl: { rayons: {}, p: {} }, photos: {} })) fs.writeFileSync(path.join(data, `${f}.json`), JSON.stringify(v));
  fs.writeFileSync(path.join(racine, "worker", "retires.json"), JSON.stringify({ fiches: { be: { "tres-vieille": "produit-coolblue-894008" }, nl: {}, rayons: [], rayonsNl: [] } }));
  fs.writeFileSync(path.join(flux, "catalogue.json"), JSON.stringify({ genere: new Date().toISOString(), c: { [awin]: [["1", "Logitech G PRO X Casque Gamer", "Logitech", 84, url(834911), "i", "casques gamer", 1]] } }));
  const lancer = () => { const r = spawnSync(process.execPath, [SCRIPT, flux], { env: { ...process.env, QA_DONNEES: data }, encoding: "utf8" }); assert.equal(r.status, 0, r.stderr); return r.stdout; }, lire = (f) => JSON.parse(fs.readFileSync(path.join(racine, f), "utf8"));
  lancer();
  const a = lire("data/products/coolblue-834911.json"); assert.equal(a.category, "casques-gaming"); assert.equal(a.gtin, "5702018063705"); assert.equal(a.slug, "produit-coolblue-834911"); assert.deepEqual(a.history, h);
  assert.equal(lire("data/products/coolblue-917061.json").category, "claviers-souris"); assert.equal(lire("data/products/coolblue-4.json").category, "frigos-inconnu");
  assert.ok(!fs.existsSync(path.join(data, "products", "coolblue-894008.json"))); assert.deepEqual(lire("data/offers.json").offers, {});
  const { fiches: F } = lire("worker/retires.json"); assert.equal(F.rayons[F.be["produit-coolblue-894008"]], "televiseurs"); assert.equal(F.be["produit-bol-0195950644784"], "produit-coolblue-969425"); assert.equal(F.be["tres-vieille"], F.be["produit-coolblue-894008"]);
  assert.equal(F.be["batterie-9811671"], undefined); assert.ok(Object.entries({ ...F.be, ...F.nl }).every(([x, y]) => x !== y)); assert.ok(!fs.existsSync(path.join(data, "products", "bol-8720249811671.json")));
  assert.match(lancer(), /0 déplacées, 0 retirées/);
});
test("relevés : une fiche corrigée garde son rayon, un accessoire retiré ne revient pas", async () => {
  const racine = fs.mkdtempSync(path.join(os.tmpdir(), "qa-garder-")); fs.mkdirSync(path.join(racine, "products")); fs.writeFileSync(path.join(racine, "offers.json"), '{"seen":{},"map":{},"offers":{}}');
  const code = `const { ouvrir } = await import(${JSON.stringify(new URL("../scripts/garder.mjs", import.meta.url).href)}); const { garder, P } = await ouvrir([]);
    const x = (id) => ({ id, name: "Produit " + id, image: "i", url: "u", price: 99, inStock: true, gtin: null });
    await garder(x("bol-8712285343582"), "bol", "enceintes"); await garder(x("bol-4711377384278"), "bol", "stockage"); console.log(JSON.stringify([...P.values()].map((r) => [r.id, r.category])));`;
  const r = spawnSync(process.execPath, ["--input-type=module", "-e", code], { env: { ...process.env, QA_DONNEES: racine }, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr); assert.deepEqual(JSON.parse(r.stdout), [["bol-4711377384278", "consoles"]]);
});
