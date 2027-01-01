// scripts/segments.mjs : un rayon d'un marchand qui s'effondre est signalé le matin même, même quand le total du catalogue tient.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
const SCRIPT = new URL("../scripts/segments.mjs", import.meta.url).pathname, J = new Date().toISOString().slice(0, 10);
test("segments : premier passage sans alerte, chute de 40 % d'un rayon signalée puis mémorisée", () => {
  const data = fs.mkdtempSync(path.join(os.tmpdir(), "qa-seg-")); fs.mkdirSync(path.join(data, "products"));
  const fiche = (id, merchant, category, s) => fs.writeFileSync(path.join(data, "products", `${id}.json`), JSON.stringify({ id, merchant, category, lastSeen: J, history: [{ d: J, p: 9, s }] }));
  for (let i = 0; i < 30; i++) fiche(`coolblue-${i}`, "coolblue", "tablettes", 1); for (let i = 0; i < 300; i++) fiche(`bol-${i}`, "bol", "tablettes", 1);
  fs.writeFileSync(path.join(data, "offers.json"), JSON.stringify({ offers: { "bol-1": { vandenborre: { p: 9, s: 1, d: J } } } }));
  const lancer = () => spawnSync(process.execPath, [SCRIPT], { env: { ...process.env, QA_DONNEES: data }, encoding: "utf8" });
  const a = lancer(); assert.equal(a.status, 0, a.stderr);
  assert.equal(JSON.parse(fs.readFileSync(path.join(data, "segments.json"))).s["be|coolblue|tablettes"], 30);
  for (let i = 0; i < 12; i++) fiche(`coolblue-${i}`, "coolblue", "tablettes", 0);
  const b = lancer(); assert.equal(b.status, 1); assert.match(b.stdout, /be\|coolblue\|tablettes : 30 .* 18/); assert.match(b.stdout, /nl\|coolblue/); assert.doesNotMatch(b.stdout, /\|bol\|/);
  assert.equal(lancer().status, 0); // le niveau du jour devient la référence : une seule alerte par chute
});
