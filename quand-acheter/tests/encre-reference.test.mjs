// Un nom de toner mal formé ne doit jamais arrêter la publication : le 2/01/2027, un seul a bloqué les trois sites.
import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { lire, reference } from "../src/lib/facings/encre/lire.ts";

test("toner Samsung : la référence se lit, et un nom sans numéro lisible n'en a pas", () => {
  assert.equal(reference("Samsung CLT-K404S Toner noir", "Samsung", "toner"), "Samsung CLT-404");
  assert.equal(reference("Samsung MLT-D111S", "Samsung", "toner"), "Samsung MLT-111");
  assert.equal(reference("SAMSUNG CLT-P404C RAINBOWKIT", "Samsung", "toner"), "Samsung CLT-404");
  assert.equal(reference("Samsung MLT- Toner noir", "Samsung", "toner"), null);
});

test("le lot CLT-P contient les quatre couleurs, pas un noir seul", () => {
  const x = lire("SAMSUNG CLT-P404C RAINBOWKIT"); assert.equal(x.n, 4); assert.deepEqual(x.teintes, ["K", "C", "M", "Y"]);
});

test("toutes les cartouches du catalogue se lisent sans erreur", () => {
  const dir = new URL("../data/products/", import.meta.url);
  const l = readdirSync(dir).map((f) => JSON.parse(readFileSync(new URL(f, dir), "utf8"))).filter((p) => /cartouche|encre|toner/.test(p.category));
  assert.ok(l.length > 0);
  for (const p of l) assert.doesNotThrow(() => lire(p.name), `${p.id} ${p.name}`);
});
