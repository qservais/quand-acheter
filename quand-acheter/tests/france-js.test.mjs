// public/france.js : visiteurs français des pages belges. Ses noms de magasins et ses repères doivent suivre la configuration et les composants.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { MERCHANTS } from "../config/merchants.mjs";
const lire = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url), "utf8"), S = lire("public/france.js");
test("magasins gardés pour la France : ceux de config/merchants.mjs (livre FR), pas d'autre", () => {
  const LIVRE = new RegExp(/LIVRE = \/(.+?)\/;/.exec(S)[1]);
  for (const m of MERCHANTS.filter((x) => x.livre && !x.disabled)) assert.equal(LIVRE.test(m.name), m.livre.includes("FR"), m.name);
});
test("boutons remplacés : les classes existent toujours dans les pages", () => {
  const q = lire("src/app/quand-acheter/[slug]/page.tsx"), v = lire("src/components/VoirMagasin.tsx");
  assert.match(q, /className="qa-dec"/); assert.match(q, /className="qa-3"/); assert.match(q, /className="qa-go"/);
  assert.match(v, /className="voir-mag"/); assert.match(v, /`Voir chez \$\{o\.name\} : \$\{p\.name\} \(nouvel onglet\)`/); assert.match(v, /Voir \{nom/);
});
