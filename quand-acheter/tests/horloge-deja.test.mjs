// Garde « horaire déjà servi » de l'horloge de secours (node scripts/horloge.mjs deja <workflow> "<cron>") : un passage « schedule »
// livré en retard par GitHub ne refait pas ce que l'horloge a déjà lancé. Le client gh est remplacé par un faux, qui rend GH_FAUX.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "horloge-")), script = new URL("../scripts/horloge.mjs", import.meta.url).pathname;
fs.writeFileSync(path.join(dir, "gh"), '#!/bin/sh\n[ -n "$GH_PANNE" ] && { echo "HTTP 502" >&2; exit 1; }\nprintf "%s" "$GH_FAUX"\n', { mode: 0o755 });
function garde(runs, { maintenant = "2026-12-23T13:12:00Z", cron = "15 7 * * *", panne = "" } = {}) {
  const sortie = path.join(dir, `sortie-${Math.random().toString(36).slice(2)}`); fs.writeFileSync(sortie, "");
  const r = spawnSync(process.execPath, [script, "deja", "alertes.yml", cron], { encoding: "utf8",
    env: { PATH: `${dir}${path.delimiter}${process.env.PATH}`, GH_FAUX: JSON.stringify(runs), GH_PANNE: panne, HORLOGE_MAINTENANT: maintenant, GITHUB_RUN_ID: "999", GITHUB_OUTPUT: sortie, R: "qservais/quand-acheter" } });
  return { code: r.status, oui: fs.readFileSync(sortie, "utf8").includes("oui=1"), texte: r.stdout };
}
const horloge = (plus = {}) => ({ id: 1, status: "completed", conclusion: "success", created_at: "2026-12-23T07:50:20Z", display_title: "Alertes de baisse (horloge 15 7 * * *)", ...plus });

test("horaire servi par l'horloge à 7 h 50 : le passage GitHub de 13 h 12 ne fait rien", () => {
  const r = garde([horloge()]);
  assert.equal(r.code, 0); assert.ok(r.oui, r.texte);
  assert.ok(garde([horloge({ status: "in_progress", conclusion: null })]).oui, "un lancement encore en cours compte");
});

test("le passage a lieu si l'horloge n'a pas servi cet horaire", () => {
  assert.ok(!garde([]).oui, "aucun lancement");
  assert.ok(!garde([horloge({ conclusion: "failure" })]).oui, "lancement de l'horloge en échec : le passage en retard rattrape");
  assert.ok(!garde([horloge({ created_at: "2026-12-22T07:50:20Z" })]).oui, "lancement de la veille, avant l'échéance du jour");
  assert.ok(!garde([horloge({ display_title: "Alertes de baisse (e-mails)" })]).oui, "lancement à la main (aperçu), pas de l'horloge");
  assert.ok(!garde([horloge({ display_title: "Alertes de baisse (horloge 40 5 * * *)" })]).oui, "horloge, mais pour un autre horaire");
  assert.ok(!garde([horloge({ id: 999 })]).oui, "l'exécution elle-même ne compte pas");
});

test("passage en retard arrivé le lendemain avant l'échéance : l'horaire de la veille, servi, n'est pas refait", () => {
  assert.ok(garde([horloge()], { maintenant: "2026-12-24T02:55:00Z" }).oui);
});

test("au moindre doute, le passage a lieu", () => {
  const panne = garde([horloge()], { panne: "1" });
  assert.equal(panne.code, 0); assert.ok(!panne.oui); assert.match(panne.texte, /le passage a lieu/);
  const illisible = garde([horloge()], { cron: "n'importe quoi" });
  assert.equal(illisible.code, 0); assert.ok(!illisible.oui);
});
