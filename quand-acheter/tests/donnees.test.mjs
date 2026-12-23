// Garde-fous de la chaîne de données : lecture stricte et écriture en deux temps (scripts/fichiers.mjs), contrôle avant commit
// (scripts/verifier-donnees.mjs), codes-barres et bornes de prix (scripts/garder.mjs), bilan par magasin (scripts/bilan-releve.mjs),
// offres gardées quand une page est en panne (scripts/offers.mjs). Données fabriquées, aucun appel réseau.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { ecrire, lire } from "../scripts/fichiers.mjs";
import { perdu, taille } from "../scripts/verifier-donnees.mjs";
import { code, prixFiche, vraisemblable } from "../scripts/garder.mjs";
import { alertes, bilan } from "../scripts/bilan-releve.mjs";
import { retraits } from "../scripts/offers.mjs";

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "qa-donnees-"));

test("lire : fichier absent = valeur de secours, fichier abîmé = arrêt (jamais lu comme vide)", async () => {
  const d = tmp(), f = path.join(d, "offers.json");
  assert.deepEqual(await lire(f, { offers: {} }), { offers: {} });
  fs.writeFileSync(f, '{"offers":{"a":{"bol":{"p":1'); // écriture coupée
  await assert.rejects(lire(f, { offers: {} }), /illisible/);
  fs.writeFileSync(f, '{"offers":{"a":1}}'); assert.deepEqual(await lire(f, {}), { offers: { a: 1 } });
});
test("ecrire : le fichier est remplacé d'un coup, sans .tmp laissé", async () => {
  const d = tmp(), f = path.join(d, "bol.json"); fs.writeFileSync(f, "ancien");
  await ecrire(f, '{"a":1}');
  assert.equal(fs.readFileSync(f, "utf8"), '{"a":1}'); assert.deepEqual(fs.readdirSync(d), ["bol.json"]);
});

test("taille : une entrée par offre, par point de courbe, par photo", () => {
  assert.equal(taille({ seen: { x: "d" }, map: { x: { f1: ["u"], f2: ["u", "v"] } }, offers: { f1: { bol: { p: 1 }, coolblue: { p: 2 } }, f2: { bol: { p: 3 } } } }), 1 + 2 + 3);
  assert.equal(taille({ f1: { v: "2026-12-22", h: [["d", 1], ["e", 2]] } }), 3);
  assert.equal(taille({ f1: ["a", "b"], f2: ["c"] }), 3);
  assert.equal(taille({}), 0); assert.equal(taille([]), 0);
});
test("perdu : plus de 20 % d'entrées en moins, sauf petit fichier", () => {
  assert.equal(perdu(1000, 799), true); assert.equal(perdu(1000, 800), false); assert.equal(perdu(1000, 0), true);
  assert.equal(perdu(1000, 1500), false);
  assert.equal(perdu(5, 0), false); // demandes traitées, état d'un relevé
});

test("code : les zéros de tête ne font pas deux produits", () => {
  assert.equal(code("0017817852470"), code("17817852470")); assert.equal(code(17817852470), "17817852470");
  assert.notEqual(code("8715946728711"), code("8715946728712")); assert.equal(code(null), null); assert.equal(code(""), "");
});
test("vraisemblable : entre 0,4 et 2,5 fois le prix de la fiche", () => {
  assert.equal(vraisemblable(0.9, 27.39), false); // litière chez Conrad contre Maxi Zoo
  assert.equal(vraisemblable(949000, 545.7), false); // lave-linge LG
  assert.equal(vraisemblable(88, 99), true); assert.equal(vraisemblable(40, 100), true); assert.equal(vraisemblable(250, 100), true);
  assert.equal(vraisemblable(153, 319), true); // Electrolux chez un vendeur de bol contre le prix catalogue : écart vrai
  assert.equal(vraisemblable(39.99, 100), false); assert.equal(vraisemblable(250.01, 100), false);
  assert.equal(vraisemblable(10, undefined), true); // fiche sans prix : rien à comparer
  assert.equal(prixFiche({ history: [{ d: "2026-12-01", p: 80 }, { d: "2026-12-20", p: 99 }, { d: "2025-01-01", p: 10, a: 1 }] }), 99); // un ancien prix d'archive ne sert pas de repère
});

test("offres : une panne garde l'offre, un vendeur dont plus aucune page ne donne de prix garde tout", () => {
  assert.deepEqual(retraits(["a", "b"], 40), ["a", "b"]);
  assert.deepEqual(retraits(["a", "b"], 0), ["a", "b"]); // petit vendeur : deux produits retirés, c'est plausible
  assert.deepEqual(retraits(["a", "b", "c", "d", "e"], 0), []); // format des pages changé
  assert.deepEqual(retraits([], 0), []);
});

const jours = (fin, n, sauf = []) => [...Array(n)].map((_, i) => new Date(Date.parse(fin) - i * 864e5).toISOString().slice(0, 10)).filter((d) => !sauf.includes(d)).reverse().map((d) => ({ d, p: 10, s: 1 }));
test("bilan : un magasin sauté le jour même ressort, pas un magasin relevé comme d'habitude", () => {
  const J = "2026-12-22", fiches = [
    ...[...Array(30)].map(() => ({ merchant: "bol", history: jours(J, 8) })),
    ...[...Array(30)].map(() => ({ merchant: "zooplus", history: jours(J, 8, [J]) })), // pas relevé le 22
    ...[...Array(30)].map(() => ({ merchant: "neuf", history: jours(J, 1) })), // magasin ajouté aujourd'hui
    { merchant: "bol", history: [{ d: J, p: 5, s: 1, a: 1 }] }, // prix d'archive : pas un relevé
  ];
  const offres = { f1: { gomibo: { d: "2026-12-21" }, lego: { d: J }, vieux: { d: "2026-12-01" } } };
  for (let i = 0; i < 25; i++) offres[`g${i}`] = { gomibo: { d: "2026-12-21" }, lego: { d: J } };
  const b = bilan(fiches, offres, J), par = Object.fromEntries(b.magasins.map((x) => [x.m, x]));
  assert.equal(b.total, 60); assert.deepEqual([par.bol.n, par.bol.moy, par.bol.bas], [30, 30, false]);
  assert.deepEqual([par.zooplus.n, par.zooplus.moy, par.zooplus.bas], [0, 30, true]); assert.equal(par.neuf.bas, false);
  assert.deepEqual(b.vendeurs.map((x) => [x.m, x.n, x.total, x.bas]), [["gomibo", 0, 26, true], ["lego", 26, 26, false]]); // « vieux » n'est plus en ligne
  const a = alertes(b, J); assert.equal(a.length, 2); assert.match(a[0], /^zooplus : 0 fiches relevées le 2026-12-22, contre 30 par jour/); assert.match(a[1], /^gomibo : 0 offres revues/);
  assert.deepEqual(alertes(b, J, new Set(["zooplus", "gomibo"])), []); // relevés plus tard dans la journée
  // Journée en cours : une matinée ne se compare pas à des journées entières, seul un magasin sans rien du tout ressort.
  const matin = bilan([...[...Array(30)].map((_, i) => ({ merchant: "coolblue", history: jours(J, 8, i < 20 ? [J] : []) })), ...[...Array(30)].map(() => ({ merchant: "zooplus", history: jours(J, 8, [J]) }))], {}, J);
  assert.deepEqual(matin.magasins.map((x) => [x.m, x.n, x.bas]), [["coolblue", 10, true], ["zooplus", 0, true]]);
  assert.equal(alertes(matin, J).length, 2); assert.deepEqual(alertes(matin, J, new Set(), true).map((a) => a.split(" ")[0]), ["zooplus"]);
  assert.equal(bilan([], {}, J).total, 0);
});
