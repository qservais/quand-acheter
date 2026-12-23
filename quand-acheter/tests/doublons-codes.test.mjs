// scripts/vandenborre-doublons.mjs, étape 3, lancé sur des données fabriquées (QA_DONNEES) : un code-barres aux zéros de tête sur deux fiches
// = une seule fiche, l'autre devient une offre et son adresse redirige. À blanc rien n'est écrit ; relancé, il ne reste rien à faire.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const SCRIPT = new URL("../scripts/vandenborre-doublons.mjs", import.meta.url).pathname, jour = (i) => new Date(Date.now() - i * 864e5).toISOString().slice(0, 10);
const tout = (d) => fs.readdirSync(d, { recursive: true }).filter((f) => fs.statSync(path.join(d, f)).isFile()).sort().map((f) => [f, fs.readFileSync(path.join(d, f), "utf8")]);

test("codes-barres en double : fusion à blanc puis écrite, idempotente", () => {
  const racine = fs.mkdtempSync(path.join(os.tmpdir(), "qa-doublons-")), data = path.join(racine, "data"), W = path.join(racine, "worker", "retires.json");
  fs.mkdirSync(path.join(data, "products"), { recursive: true }); fs.mkdirSync(path.join(racine, "worker"));
  // de : jour du dernier relevé (0 = aujourd'hui), n : nombre de jours relevés.
  const fiche = (id, merchant, gtin, p, de, n) => fs.writeFileSync(path.join(data, "products", `${id}.json`), JSON.stringify({ id, slug: `produit-${id}`, merchant, url: `https://exemple.test/${id}`, category: "enceintes", name: `Produit ${id}`, gtin, firstSeen: jour(de + n - 1), history: [...Array(n)].map((_, i) => ({ d: jour(de + n - 1 - i), p, s: 1 })), lastSeen: jour(de) }));
  fiche("bol-0017817852470", "bol", "0017817852470", 88, 1, 2); fiche("coolblue-953959", "coolblue", "17817852470", 99, 0, 12); // même produit, deux magasins
  fiche("coolblue-10", "coolblue", "0400000000001", 64, 0, 5); fiche("zooplus-10", "zooplus", "400000000001", 19.99, 0, 9); // même code, prix sans rapport : autre conditionnement
  fiche("coolblue-20", "coolblue", "0500000000002", 50, 3, 3); fiche("coolblue-21", "coolblue", "500000000002", 50, 0, 4); // même magasin : historiques réunis
  fiche("costway-1", "costway", "0017817852470", 90, 0, 30); // fiche France seulement : jamais rapprochée des fiches belges
  fiche("coolblue-30", "coolblue", "8000000000003", 20, 0, 3); // sans doublon
  for (const [f, v] of Object.entries({ offers: { seen: {}, map: {}, offers: {} }, anciens: {}, archives: {}, bol: {}, nl: { rayons: {}, p: {} }, photos: {} })) fs.writeFileSync(path.join(data, `${f}.json`), JSON.stringify(v));
  fs.writeFileSync(W, JSON.stringify({ pourquoi: "", slugs: [], fiches: { be: { "vieille-adresse": "produit-bol-0017817852470" }, nl: {} } }));
  const lancer = (...a) => spawnSync(process.execPath, [SCRIPT, ...a], { env: { ...process.env, QA_DONNEES: data }, encoding: "utf8" });
  const lire = (f) => JSON.parse(fs.readFileSync(path.join(racine, f), "utf8")), fiches = () => fs.readdirSync(path.join(data, "products")).sort();

  const avant = tout(racine), blanc = lancer("--dry");
  assert.equal(blanc.status, 0, blanc.stderr); assert.match(blanc.stdout, /à blanc : fiches 8 -> 6.*codes-barres en double 3 -> 1/); assert.match(blanc.stdout, /"codesOffres":1,"codesFusionnes":1,"codesEcartPrix":1/);
  assert.deepEqual(tout(racine), avant); // à blanc : aucun fichier touché

  const r = lancer(); assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(fiches(), ["coolblue-10.json", "coolblue-21.json", "coolblue-30.json", "coolblue-953959.json", "costway-1.json", "zooplus-10.json"]);
  // La fiche à l'historique le plus long reste ; l'autre devient l'offre de son magasin, avec son dernier prix et sa date.
  const o = lire("data/offers.json").offers["coolblue-953959"].bol;
  assert.deepEqual([o.p, o.d, o.u, o.h], [88, jour(1), "https://exemple.test/bol-0017817852470", [[jour(2), 88]]]);
  assert.equal(lire("data/products/coolblue-953959.json").history.length, 12);
  // Même magasin : un point par jour (3 jours de la fiche retirée, 4 de la fiche gardée, dont un jour commun).
  const c = lire("data/products/coolblue-21.json"); assert.equal(c.history.length, 6); assert.equal(c.firstSeen, jour(5)); assert.equal(c.lastSeen, jour(0));
  // Anciennes adresses : vers la fiche gardée, en un seul saut même pour une redirection plus ancienne.
  assert.deepEqual(lire("worker/retires.json").fiches.be, { "vieille-adresse": "produit-coolblue-953959", "produit-bol-0017817852470": "produit-coolblue-953959", "produit-coolblue-20": "produit-coolblue-21" });

  const apres = tout(racine), encore = lancer();
  assert.equal(encore.status, 0, encore.stderr); assert.match(encore.stdout, /rien à faire/); assert.deepEqual(tout(racine), apres);
});
