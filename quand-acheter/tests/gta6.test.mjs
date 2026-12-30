// Produits de gta6secretmap.com (/api/gta6.json) : node --test tests/gta6.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { CHOIX, lienAmi, MARCHANDS_AUTORISES } from "../config/gta6.mjs";
import { estSuivi, lienRemunere } from "../config/merchants.mjs";

test("une seule entrée par fiche, avec ses deux textes", () => {
  assert.equal(new Set(CHOIX.map((c) => c.id)).size, CHOIX.length);
  for (const c of CHOIX) assert.ok(c.nom && c.fr && c.en && c.plateformes.length, c.id);
});
test("lien direct : Awin seulement, marqué et toujours rémunéré", () => {
  const u = lienAmi(lienRemunere("coolblue", "https://www.coolblue.be/fr/produit/942773/"));
  assert.match(u, /[?&]clickref=gta6secretmap&/); assert.ok(estSuivi(u));
  assert.equal(new URL(u).searchParams.get("ued"), "https://www.coolblue.be/fr/produit/942773/");
  assert.equal(lienAmi(lienRemunere("bol", "https://www.bol.com/be/fr/p/x/1/")), null);
  assert.equal(lienAmi("https://www.amazon.fr/dp/B09QFLJ1ZV?tag=quandachete0c-21"), null);
});
test("bol et Amazon jamais autorisés sur le site ami", () => { for (const m of MARCHANDS_AUTORISES) assert.ok(!/^(bol|amazon)/.test(m), m); });
