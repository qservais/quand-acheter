// scripts/retirer-magasins.mjs sur des données fabriquées (QA_DONNEES) : fiche reprise par un magasin partenaire à la même adresse, sinon supprimée et redirigée.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
const SCRIPT = new URL("../scripts/retirer-magasins.mjs", import.meta.url).pathname, jour = (i) => new Date(Date.now() - i * 864e5).toISOString().slice(0, 10);
test("retrait des magasins sans affiliation", () => {
  const racine = fs.mkdtempSync(path.join(os.tmpdir(), "qa-retrait-")), data = path.join(racine, "data"), W = path.join(racine, "worker", "retires.json");
  fs.mkdirSync(path.join(data, "products"), { recursive: true }); fs.mkdirSync(path.join(racine, "worker"));
  const fiche = (id, merchant, gtin, category) => fs.writeFileSync(path.join(data, "products", `${id}.json`), JSON.stringify({ id, slug: `produit-${id}`, merchant, url: "https://exemple.test/", category, name: `Produit ${id}`, image: "https://exemple.test/x.jpg", gtin, firstSeen: jour(9), history: [{ d: jour(9), p: 50, s: 1 }], lastSeen: jour(0) }));
  fiche("mrbricolage-1", "mrbricolage", "0077924029226", "barbecues"); fiche("ikea-2", "ikea", null, "canapes"); fiche("zooplusnl-3", "zooplusnl", null, "croquettes-chien"); fiche("coolblue-4", "coolblue", "4000000000004", "barbecues");
  const o = (p, s, d) => ({ u: "https://www.bol.com/be/fr/p/x/1/", p, s, d, h: [[jour(5), p + 5], [jour(2), p]] });
  for (const [f, v] of Object.entries({ offers: { seen: {}, map: { gomibo: { "ikea-2": ["u"] } }, offers: { "mrbricolage-1": { bol: o(40, 1, jour(0)), conrad: o(45, 1, jour(0)) }, "coolblue-4": { maxizoo: o(9, 1, jour(0)) } } }, anciens: { "ikea-2": [["2025-01-01", 9]], "coolblue-4|maxizoo": [["2025-01-01", 9]], "mrbricolage-1": [["2025-02-01", 60]], "mrbricolage-1|bol": [["2025-01-01", 48]] }, archives: { vu: {} }, bol: { "ikea-2": { h: [] }, "mrbricolage-1": { h: [[jour(8), 47]] } }, nl: { rayons: {}, p: {} }, photos: {} })) fs.writeFileSync(path.join(data, `${f}.json`), JSON.stringify(v));
  fs.writeFileSync(W, JSON.stringify({ pourquoi: "", slugs: [], fiches: { be: { ancienne: "produit-ikea-2" }, nl: {}, rayons: [], rayonsNl: [] } }));
  const lancer = (...a) => { const r = spawnSync(process.execPath, [SCRIPT, ...a], { env: { ...process.env, QA_DONNEES: data }, encoding: "utf8" }); assert.equal(r.status, 0, r.stderr); return r.stdout; }, lire = (f) => JSON.parse(fs.readFileSync(path.join(racine, f), "utf8"));
  lancer("--dry"); assert.equal(fs.readdirSync(path.join(data, "products")).length, 4);
  lancer(); assert.deepEqual(fs.readdirSync(path.join(data, "products")).sort(), ["bol-0077924029226.json", "coolblue-4.json"]);
  const y = lire("data/products/bol-0077924029226.json"); assert.equal(y.slug, "produit-mrbricolage-1"); assert.equal(y.image, null); assert.deepEqual(y.history.map((h) => h.p), [47, 45, 40, 40]); // les prix de bol, pas ceux de Mr Bricolage
  assert.deepEqual(Object.keys(lire("data/offers.json").offers), ["bol-0077924029226"]); assert.deepEqual(Object.keys(lire("data/offers.json").offers["bol-0077924029226"]), ["conrad"]); assert.deepEqual(lire("data/anciens.json"), { "bol-0077924029226": [["2025-01-01", 48]] }); assert.deepEqual(lire("data/bol.json"), {});
  const { fiches: F } = lire("worker/retires.json"); assert.equal(F.rayons[F.be["produit-ikea-2"]], "canapes"); assert.equal(F.be.ancienne, F.be["produit-ikea-2"]); assert.equal(F.rayonsNl[F.nl["produit-zooplusnl-3"]], "droogvoer-voor-honden"); assert.ok(!("produit-mrbricolage-1" in F.be));
  assert.match(lancer(), /: 0 fiches de magasins retirés/);
});
