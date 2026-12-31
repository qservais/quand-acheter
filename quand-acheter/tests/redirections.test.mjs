// Cloudflare refuse le site entier au-delà de 100 redirections « dynamiques » ou 2 000 fixes. Est dynamique une règle à étoile ou à variable,
// et toute règle écrite après elle (publication néerlandaise du 31/12/2026 refusée à la 101e, après une heure de dépôt).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { FICHIERS as NL } from "../nl/patchs.mjs";
import { FICHIERS as FR } from "../france/patchs.mjs";
const SITES = { belgique: fs.readFileSync(new URL("../public/_redirects", import.meta.url), "utf8"), france: FR.find(([f]) => f === "public/_redirects")[1], "pays-bas": NL.find(([f]) => f === "public/_redirects")[1] };
for (const [site, texte] of Object.entries(SITES)) test(`redirections acceptées par Cloudflare : ${site}`, () => {
  const l = texte.split("\n").map((x) => x.trim()).filter((x) => x && !x.startsWith("#")).map((x) => x.split(/\s+/)[0]);
  const i = l.findIndex((x) => /[*]|\/:/.test(x)), fixes = i < 0 ? l.length : i;
  assert.ok(l.length > 0); assert.ok(l.length - fixes <= 100, `${l.length - fixes} règles à partir de la première à étoile`); assert.ok(fixes <= 2000);
  assert.deepEqual(l.filter((x, k) => l.indexOf(x) !== k), [], "adresse redirigée deux fois");
});
