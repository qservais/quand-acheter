// Les deux noms d'une fiche ne se contredisent pas : une TV de 55 pouces était annoncée en 65 pouces sur le site français (CHiQ M55QN9G, 1/01/2027).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { contredit } from "../scripts/tri-catalogue.mjs";
const lire = (f) => JSON.parse(fs.readFileSync(new URL(`../data/${f}`, import.meta.url), "utf8"));
test("« inch » et « pouces » se comparent", () => {
  assert.match(contredit("CHiQ M55QN9G, Smart TV 65 Inch, QLED", "CHiQ M55QN9G, Smart TV 55 Inch, QLED"), /^écran 65 \/ 55$/);
  assert.match(contredit('Monitor LG 32U720A-B 32" UltraHD', "LG UltraFine 32U720A-B, 27 inch"), /^écran/);
  assert.equal(contredit("Hisense 100U7KQ, 100 pouces", "Hisense 100U7KQ, 100 inch"), null);
});
test("fiches corrigées le 1/01/2027 : nom français et nom néerlandais d'accord, adresse néerlandaise inchangée", () => {
  const nl = lire("nl.json").p, fin = { "bol-0619659224318": "sandisk-sdxc-extreme-pro-256gb-9224318", "bol-8806096506875": "lg-ultrafine-32u720a-b-4k-va-monitor-usb-c-90w-27-inch-8806096506875" };
  for (const e of ["0619659224318", "6901210247008", "6972570964270", "8581680595069", "8592344205507", "8806096506875", "8901606407700", "6942147498095", "6941948702431", "8718863036877"]) {
    const id = `bol-${e}`, f = new URL(`../data/products/${id}.json`, import.meta.url); if (!fs.existsSync(f)) continue;
    const p = lire(`products/${id}.json`); assert.equal(contredit(p.name, nl[id][0]), null, `${p.name} / ${nl[id][0]}`); if (fin[id]) assert.equal(nl[id][2], fin[id]);
  }
});
