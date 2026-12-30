// Fiches Apple de Joybuy (config/joybuy-fiches.mjs), créées par scripts/bol-flux-appliquer.mjs sur des données fabriquées (QA_DONNEES). Aucun appel réseau.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { JOYBUY_FICHES } from "../config/joybuy-fiches.mjs";
import { CATEGORIES } from "../config/categories.mjs";
import { enNeerlandais, nomDe, slugDe } from "../config/langues.mjs";

const SCRIPT = new URL("../scripts/bol-flux-appliquer.mjs", import.meta.url).pathname, sans0 = (e) => e.replace(/^0+/, "");

test("liste : rayons existants, codes-barres valides, un nom par fiche dans chaque langue", () => {
  const rayons = new Set(CATEGORIES.map((c) => c.slug));
  for (const [rayon, ean, fr, nl] of JOYBUY_FICHES) {
    assert.ok(rayons.has(rayon), rayon); assert.ok(fr && nl, ean);
    assert.match(ean, /^\d{13}$/); assert.equal([...ean].reduce((s, x, i) => s + x * (i % 2 ? 3 : 1), 0) % 10, 0, ean);
  }
  for (const i of [1, 2, 3]) assert.equal(new Set(JOYBUY_FICHES.map((x) => x[i])).size, JOYBUY_FICHES.length);
});

test("fiche créée avec prix, stock et photo ; rupture en attente ; code déjà suivi : une offre, pas de fiche", () => {
  const racine = fs.mkdtempSync(path.join(os.tmpdir(), "qa-joybuy-")), data = path.join(racine, "data"), flux = path.join(racine, "flux"), lien = "https://www.joybuy.nl/landingPage/dp/x/10406086?siteCode=NL-Site";
  fs.mkdirSync(path.join(data, "products"), { recursive: true }); fs.mkdirSync(flux);
  const [a, rupture, suivi] = JOYBUY_FICHES, hier = new Date(Date.now() - 864e5).toISOString().slice(0, 10), genere = new Date(Date.now() - 36e5).toISOString();
  fs.writeFileSync(path.join(data, "products", "bol-1.json"), JSON.stringify({ id: "bol-1", slug: "bol-1", merchant: "bol", url: "https://www.bol.com/be/fr/p/x/1/", category: suivi[0], name: "Déjà suivi", gtin: suivi[1], firstSeen: hier, history: [{ d: hier, p: 1000, s: 1 }], lastSeen: hier }));
  fs.writeFileSync(path.join(data, "offers.json"), JSON.stringify({ seen: {}, map: {}, offers: {} }));
  const p = { [sans0(a[1])]: [900, 1], [sans0(rupture[1])]: [800, 0], [sans0(suivi[1])]: [950, 1] };
  fs.writeFileSync(path.join(flux, "awin-flux.json"), JSON.stringify({ v: 2, genere, flux: {}, p: Object.fromEntries(Object.entries(p).map(([e, x]) => [e, { 123930: [...x, lien] }])) }));
  fs.writeFileSync(path.join(flux, "awin-infos.json"), JSON.stringify(Object.fromEntries(Object.keys(p).map((e) => [e, { o: { 123930: { i: ["https://images.test/a.jpg"] } } }]))));
  const lancer = () => { const r = spawnSync(process.execPath, [SCRIPT, flux], { env: { ...process.env, QA_DONNEES: data }, encoding: "utf8" }); assert.equal(r.status, 0, r.stderr); return r.stdout; };
  const lire = (f) => JSON.parse(fs.readFileSync(path.join(data, f), "utf8"));
  assert.match(lancer(), /\[joybuy\] 1 fiches Apple créées/);
  const f = lire(`products/joybuy-${a[1]}.json`), nl = lire("nl.json");
  assert.equal(f.name, a[2]); assert.equal(f.category, a[0]); assert.equal(f.url, lien); assert.equal(f.history.at(-1).p, 900);
  assert.equal(enNeerlandais(f, nl), true); assert.equal(nomDe(f, nl), a[3]); assert.match(slugDe(f, nl), new RegExp(`${a[1].slice(-7)}$`));
  assert.deepEqual(fs.readdirSync(path.join(data, "products")).sort(), ["bol-1.json", `joybuy-${a[1]}.json`].sort());
  assert.equal(lire("offers.json").offers["bol-1"].joybuy.p, 950);
  // Les codes sans fiche sont demandés au serveur.
  const eans = new Set(fs.readFileSync(path.join(flux, "eans.txt"), "utf8").split("\n")); for (const [, e] of JOYBUY_FICHES) assert.ok(eans.has(e));
  // Second passage : rien de recréé.
  assert.match(lancer(), /\[joybuy\] 0 fiches Apple créées/);
});

test("photos de Joybuy autorisées par la règle de sécurité du site", () => {
  const regle = fs.readFileSync(new URL("../public/_headers", import.meta.url), "utf8").match(/img-src ([^;]+)/)[1].split(" ");
  assert.ok(regle.includes("https://*.joy-sourcing.com"));
});
