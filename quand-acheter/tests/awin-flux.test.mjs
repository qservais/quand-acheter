// scripts/awin-flux.mjs lancé avec un faux curl (aucun appel réseau) : les écritures du stock des flux Awin et Google.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const SCRIPT = new URL("../scripts/awin-flux.mjs", import.meta.url).pathname;
// Écriture du flux → en stock (1) ou non (0).
const CAS = { in_stock: 1, "in stock": 1, InStock: 1, 1: 1, out_of_stock: 0, "out of stock": 0, unavailable: 0, preorder: 0, 0: 0 };

test("flux Awin : « in_stock » (Joybuy) compte comme en stock, « out_of_stock » non", () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "qa-awin-")), ean = (i) => `400000000${1000 + i}`;
  fs.writeFileSync(path.join(d, "liste.csv"), "Advertiser ID,Advertiser Name,Feed Name,Language,Membership Status,Datafeed Format,Feed ID,Last Imported,Primary Region,No of products,URL\n123930,Joybuy BNL,Principal,english,active,Google,F1,2026-12-29,NL,9,https://flux.test/F1\n");
  fs.writeFileSync(path.join(d, "flux.csv"), "advertiser_id,title,link,gtin,availability,price,condition\n" + Object.keys(CAS).map((s, i) => `123930,Produit ${i},https://www.joybuy.nl/dp/${i},${ean(i)},${s},10.00 EUR,new`).concat("123930,Krups,https://www.joybuy.nl/dp/90,13045380404103,in_stock,91.00 EUR,new", "123930,LEGO,https://www.joybuy.nl/dp/91,205702018063705371,in_stock,225.00 EUR,new").join("\n") + "\n");
  fs.writeFileSync(path.join(d, "eans.txt"), Object.keys(CAS).map((_, i) => ean(i)).concat("3045380404106", "5702018063705").join("\n"));
  // Faux curl : la liste pour l'adresse de la liste, le flux pour la sienne ; tout le reste échoue.
  fs.writeFileSync(path.join(d, "curl"), `#!/bin/sh\nread -r l\ncase "$l" in *feedList*) cat "${d}/liste.csv";; *flux.test/F1*) cat "${d}/flux.csv";; *) exit 22;; esac\n`, { mode: 0o755 });
  // Les flux Daisycon passent par fetch : coupé ici.
  fs.writeFileSync(path.join(d, "sans-reseau.mjs"), "globalThis.fetch = async () => { throw new Error(\"réseau coupé (essai)\"); };\n");
  const r = spawnSync(process.execPath, ["--import", path.join(d, "sans-reseau.mjs"), SCRIPT], { cwd: d, env: { ...process.env, PATH: `${d}:${process.env.PATH}`, AWIN_FEED_KEY: "essai", AWIN_CACHE: "" }, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  const { p } = JSON.parse(fs.readFileSync(path.join(d, "awin-flux.json"), "utf8"));
  assert.deepEqual(Object.fromEntries(Object.keys(CAS).map((s, i) => [s, p[ean(i)]["123930"][1]])), CAS);
  // Code du carton et code LEGO collé (flux Coolblue) : rapprochés du code du produit suivi.
  assert.equal(p["3045380404106"]["123930"][0], 91); assert.equal(p["5702018063705"]["123930"][0], 225);
});

test("flux d'un même magasin en deux langues : la page française et la page néerlandaise sont gardées, quel que soit l'ordre des flux", () => {
  for (const ordre of [["F1", "F2"], ["F2", "F1"]]) {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), "qa-awin-")), ean = "4000000001000", L = { F1: "french", F2: "dutch" }, U = { F1: "fr/produits", F2: "nl/producten" };
    fs.writeFileSync(path.join(d, "liste.csv"), "Advertiser ID,Advertiser Name,Feed Name,Language,Membership Status,Datafeed Format,Feed ID,Last Imported,Primary Region,No of products,URL\n" + ordre.map((f) => `16159,DreamLand,${f},${L[f]},active,Google,${f},2026-12-29,BE,1,https://flux.test/${f}`).join("\n") + "\n");
    for (const f of ordre) fs.writeFileSync(path.join(d, `${f}.csv`), `advertiser_id,title,link,gtin,availability,price,condition\n16159,Produit,https://www.dreamland.be/${U[f]}/a/1,${ean},in_stock,10.00 EUR,new\n`);
    fs.writeFileSync(path.join(d, "eans.txt"), ean);
    fs.writeFileSync(path.join(d, "curl"), `#!/bin/sh\nread -r l\ncase "$l" in *feedList*) cat "${d}/liste.csv";; *flux.test/F1*) cat "${d}/F1.csv";; *flux.test/F2*) cat "${d}/F2.csv";; *) exit 22;; esac\n`, { mode: 0o755 });
    fs.writeFileSync(path.join(d, "sans-reseau.mjs"), "globalThis.fetch = async () => { throw new Error(\"réseau coupé (essai)\"); };\n");
    const r = spawnSync(process.execPath, ["--import", path.join(d, "sans-reseau.mjs"), SCRIPT], { cwd: d, env: { ...process.env, PATH: `${d}:${process.env.PATH}`, AWIN_FEED_KEY: "essai", AWIN_CACHE: "" }, encoding: "utf8" });
    assert.equal(r.status, 0, r.stderr);
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(d, "awin-flux.json"), "utf8")).p[ean]["16159"], [10, 1, "https://www.dreamland.be/fr/produits/a/1", "https://www.dreamland.be/nl/producten/a/1"]);
  }
});

test("flux d'un même magasin en deux langues : la page française et la page néerlandaise sont gardées, quel que soit l'ordre des flux", () => {
  for (const ordre of [["F1", "F2"], ["F2", "F1"]]) {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), "qa-awin-")), ean = "4000000001000", L = { F1: "french", F2: "dutch" }, U = { F1: "fr/produits", F2: "nl/producten" };
    fs.writeFileSync(path.join(d, "liste.csv"), "Advertiser ID,Advertiser Name,Feed Name,Language,Membership Status,Datafeed Format,Feed ID,Last Imported,Primary Region,No of products,URL\n" + ordre.map((f) => `16159,DreamLand,${f},${L[f]},active,Google,${f},2026-12-29,BE,1,https://flux.test/${f}`).join("\n") + "\n");
    for (const f of ordre) fs.writeFileSync(path.join(d, `${f}.csv`), `advertiser_id,title,link,gtin,availability,price,condition\n16159,Produit,https://www.dreamland.be/${U[f]}/a/1,${ean},in_stock,10.00 EUR,new\n`);
    fs.writeFileSync(path.join(d, "eans.txt"), ean);
    fs.writeFileSync(path.join(d, "curl"), `#!/bin/sh\nread -r l\ncase "$l" in *feedList*) cat "${d}/liste.csv";; *flux.test/F1*) cat "${d}/F1.csv";; *flux.test/F2*) cat "${d}/F2.csv";; *) exit 22;; esac\n`, { mode: 0o755 });
    fs.writeFileSync(path.join(d, "sans-reseau.mjs"), "globalThis.fetch = async () => { throw new Error(\"réseau coupé (essai)\"); };\n");
    const r = spawnSync(process.execPath, ["--import", path.join(d, "sans-reseau.mjs"), SCRIPT], { cwd: d, env: { ...process.env, PATH: `${d}:${process.env.PATH}`, AWIN_FEED_KEY: "essai", AWIN_CACHE: "" }, encoding: "utf8" });
    assert.equal(r.status, 0, r.stderr);
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(d, "awin-flux.json"), "utf8")).p[ean]["16159"], [10, 1, "https://www.dreamland.be/fr/produits/a/1", "https://www.dreamland.be/nl/producten/a/1"]);
  }
});
