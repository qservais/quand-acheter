// scripts/releve-fusion.mjs lancé sur des données fabriquées (QA_DONNEES) : le relevé de nuit du serveur fait foi s'il a moins de 20 heures,
// est réuni sans rien retirer ni faire sauter les relevés de GitHub entre 20 et 30 heures, est ignoré au-delà. Aucun appel réseau.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const SCRIPT = new URL("../scripts/releve-fusion.mjs", import.meta.url).pathname, jour = (h) => new Date(Date.now() - h * 36e5).toISOString().slice(0, 10);

function monter(heures) {
  const racine = fs.mkdtempSync(path.join(os.tmpdir(), "qa-releve-")), data = path.join(racine, "data"), depot = path.join(racine, "depot"), sortie = path.join(racine, "sortie");
  const ecrire = (f, v) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(v)); };
  const fiche = (id, firstSeen, pts) => ({ id, slug: id, merchant: "bol", firstSeen, history: pts.map(([d, p]) => ({ d, p, s: 1 })), lastSeen: pts.at(-1)[0] });
  const J = jour(heures); // jour du relevé du serveur
  ecrire(path.join(data, "products", "bol-1.json"), fiche("bol-1", "2026-12-01", [["2026-12-02", 10]]));
  // Offre Gomibo du site, vieille de trois jours ; le serveur, qui relit Gomibo, ne l'a plus.
  ecrire(path.join(data, "offers.json"), { seen: {}, map: {}, offers: { f1: { gomibo: { u: "g", p: 10, s: 1, d: jour(72) }, bol: { u: "b", p: 5, s: 1, d: jour(0) } } } });
  ecrire(path.join(depot, "etat.json"), { genere: new Date(Date.now() - heures * 36e5).toISOString(), scripts: { animaux: "ok", offres: "ok", bolhist: "echec" }, vendeurs: ["gomibo", "alternate"] });
  ecrire(path.join(depot, "data", "products", "bol-1.json"), fiche("bol-1", "2026-12-01", [["2026-12-02", 10], [J, 11]]));
  ecrire(path.join(depot, "data", "products", "zooplus-9.json"), { ...fiche("zooplus-9", J, [[J, 20]]), merchant: "zooplus" }); // magasin retiré (RETIRES) : jamais remis
  ecrire(path.join(depot, "data", "products", "bol-neuf.json"), fiche("bol-neuf", J, [[J, 20]])); // créée par ce relevé
  ecrire(path.join(depot, "data", "products", "bol-retiree.json"), fiche("bol-retiree", "2026-12-01", [[J, 30]])); // retirée du site depuis (doublon réuni)
  ecrire(path.join(depot, "data", "offers.json"), { seen: { gomibo: "x" }, map: {}, offers: { f1: { alternate: { u: "a", p: 12, s: 1, d: J } } } });
  const r = spawnSync(process.execPath, [SCRIPT, depot], { env: { ...process.env, QA_DONNEES: data, GITHUB_OUTPUT: sortie }, encoding: "utf8" });
  const lire = (f) => JSON.parse(fs.readFileSync(path.join(data, f), "utf8"));
  return { r, J, lire, fiches: fs.readdirSync(path.join(data, "products")).sort(), saute: fs.existsSync(sortie) ? fs.readFileSync(sortie, "utf8") : "" };
}

test("relevé du serveur de moins de 20 heures : il fait foi, GitHub saute les relevés réussis", () => {
  const { r, J, lire, fiches, saute } = monter(2);
  assert.equal(r.status, 0, r.stderr); assert.equal(saute, "animaux=1\noffres=1\n");
  assert.deepEqual(Object.keys(lire("offers.json").offers.f1).sort(), ["alternate", "bol"]); // l'offre Gomibo disparue chez le serveur disparaît
  assert.deepEqual(lire("products/bol-1.json").history.map((h) => h.d), ["2026-12-02", J]);
  assert.deepEqual(fiches, ["bol-1.json", "bol-neuf.json"]); // une fiche retirée du site entre-temps n'est pas recréée
});
test("relevé de la nuit d'avant (20 à 30 heures) : réuni sans rien retirer, GitHub refait ses relevés", () => {
  const { r, J, lire, fiches, saute } = monter(25);
  assert.equal(r.status, 0, r.stderr); assert.equal(saute, ""); assert.match(r.stdout, /vieux de 25 h, réuni sans sauter/);
  assert.deepEqual(Object.keys(lire("offers.json").offers.f1).sort(), ["alternate", "bol", "gomibo"]);
  assert.deepEqual(lire("products/bol-1.json").history.map((h) => h.d), ["2026-12-02", J]);
  assert.deepEqual(fiches, ["bol-1.json", "bol-neuf.json"]);
});
test("relevé de plus de 30 heures : ignoré, avec un avertissement", () => {
  const { r, lire, fiches, saute } = monter(31);
  assert.equal(r.status, 0, r.stderr); assert.equal(saute, ""); assert.match(r.stdout, /^::warning::\[serveur\] relevé du .* trop ancien, ignoré/);
  assert.deepEqual(Object.keys(lire("offers.json").offers.f1).sort(), ["bol", "gomibo"]); assert.deepEqual(fiches, ["bol-1.json"]);
});
