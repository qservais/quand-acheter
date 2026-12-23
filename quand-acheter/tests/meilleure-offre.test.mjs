// Correctifs du 23/12/2026 (audit de la fiche produit) : « le moins cher » dit par l'offre en stock la moins chère (src/lib/prix-actuel.ts, moinsChere ;
// src/lib/offers.ts, best), lecture des données à la construction (src/lib/lire-json.ts), lien Awin des bannières (config/merchants.mjs, estSuivi).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { moinsChere } from "../src/lib/prix-actuel.ts";
import { lireJson } from "../src/lib/lire-json.ts";
import { estSuivi, lienRemunere } from "../config/merchants.mjs";

// Les listes sont dans l'ordre de offers() : rémunéré d'abord (ordre du bouton d'achat), puis en stock, puis prix.
test("maxizoo-1340566 : 24,99 € en stock chez Maxi Zoo (non rémunéré), bol à 36,31 € : le moins cher est Maxi Zoo, pas la première de la liste", () => {
  const list = [{ id: "bol", name: "Bol", price: 36.31, stock: true, aff: true, own: false }, { id: "maxizoo", name: "Maxi Zoo", price: 24.99, stock: true, aff: false, own: true }];
  assert.equal(list[0].name, "Bol"); // le bouton d'achat reste le magasin rémunéré
  assert.deepEqual(moinsChere(list), list[1]);
});
test("mrbricolage-4053423202014 : en stock à 189 € chez Mr Bricolage, Conrad (rémunéré) en rupture à 154,99 € : pas « indisponible »", () => {
  const list = [{ id: "conrad", name: "Conrad", price: 154.99, stock: false, aff: true, own: false }, { id: "mrbricolage", name: "Mr Bricolage", price: 189, stock: true, aff: false, own: true }];
  const o = moinsChere(list);
  assert.equal(o.stock, true); assert.equal(o.price, 189); assert.equal(o.name, "Mr Bricolage");
});
test("à prix égal, l'ordre de la liste (le partenaire d'abord) ; sans stock nulle part, la première ; la liste n'est pas modifiée", () => {
  const egal = [{ name: "Bol", price: 99, stock: true }, { name: "Zooplus", price: 99, stock: true }];
  assert.equal(moinsChere(egal).name, "Bol");
  const rupture = [{ name: "Coolblue", price: 703, stock: false }, { name: "Bol", price: 650, stock: false }];
  assert.equal(moinsChere(rupture).name, "Coolblue");
  const l = [{ name: "A", price: 3, stock: true }, { name: "B", price: 1, stock: true }, { name: "C", price: 2, stock: false }];
  assert.equal(moinsChere(l).name, "B"); assert.deepEqual(l.map((x) => x.name), ["A", "B", "C"]);
  assert.equal(moinsChere([]), undefined);
});
test("lireJson : fichier absent → repli ; fichier abîmé → erreur qui nomme le fichier (la construction s'arrête)", () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "qa-lire-")), bon = path.join(d, "bon.json"), casse = path.join(d, "offers.json");
  try {
    fs.writeFileSync(bon, '{"offers":{"a":1}}'); fs.writeFileSync(casse, '{"offers":{"a":'); // écriture coupée
    assert.deepEqual(lireJson(bon, {}), { offers: { a: 1 } });
    assert.deepEqual(lireJson(path.join(d, "absent.json"), { vide: true }), { vide: true });
    assert.throws(() => lireJson(casse, {}), (e) => e.message.includes(casse) && /JSON valide/.test(e.message));
    assert.throws(() => lireJson(d, {}), (e) => e.message.includes(d) && /illisible/.test(e.message)); // présent mais illisible (un dossier) : pas un repli
  } finally { fs.rmSync(d, { recursive: true, force: true }); }
});
test("estSuivi : lien Awin d'une création (bannières LG), et rien de plus large", () => {
  assert.ok(estSuivi("https://www.awin1.com/cread.php?s=5033298&v=129095&q=626856&r=3171293"));
  assert.ok(estSuivi("https://www.awin1.com/cread.php?awinmid=85165&awinaffid=3171293&ued=https%3A%2F%2Fwww.coolblue.be%2Ffr%2Fproduit%2F1"));
  assert.ok(estSuivi(lienRemunere("acer", "https://store.acer.com/fr-be/offres-speciales")));
  assert.equal(estSuivi("https://www.awin1.com/cread.php?s=5033298&v=129095"), false); // sans notre identifiant (r)
  assert.equal(estSuivi("https://www.awin1.com/cread.php?ued=https%3A%2F%2Fx.be%2F%3Fs%3D1%26v%3D2%26r%3D3"), false);
  assert.equal(estSuivi("https://www.lg.com/be_fr/"), false);
});
