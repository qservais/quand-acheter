// Liens de suivi Daisycon (config/merchants.mjs, suiviDaisycon) : node --test tests/daisycon.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { suiviDaisycon, estSuivi } from "../config/merchants.mjs";

test("lien de l'API sans protocole et marqueur #SUB_ID# (LEGO, 17 décembre 2026)", () => {
  const f = suiviDaisycon({ id: 18488, lien: "//bdt9.net/c/?si=18488&li=1798470&wi=458049&ws=#SUB_ID#", liensProfonds: true });
  const l = f("https://www.lego.com/fr-be/product/autumn-cottage-garden-11372");
  assert.equal(l, "https://bdt9.net/c/?si=18488&li=1798470&wi=458049&ws=&dl=fr-be%2Fproduct%2Fautumn-cottage-garden-11372");
  assert.ok(estSuivi(l));
});
test("ancien marqueur #SUBID# et lien https : même résultat", () => {
  const f = suiviDaisycon({ lien: "https://jdt8.net/c/?si=17333&li=1749185&wi=458049&ws=#SUBID#", liensProfonds: true });
  assert.equal(f("https://www.lotana.be/fr/puzzle?x=1"), "https://jdt8.net/c/?si=17333&li=1749185&wi=458049&ws=&dl=fr%2Fpuzzle%3Fx%3D1");
});
test("chemin propre au programme (dl Rakuten de LEGO)", () => {
  const f = suiviDaisycon({ lien: "//bdt9.net/c/?si=18488&li=1&wi=2&ws=#SUB_ID#", liensProfonds: true }, (u) => `link?id=a&murl=${encodeURIComponent(u)}`);
  assert.equal(f("https://www.lego.com/fr-be/product/x-1"), "https://bdt9.net/c/?si=18488&li=1&wi=2&ws=&dl=link%3Fid%3Da%26murl%3Dhttps%253A%252F%252Fwww.lego.com%252Ffr-be%252Fproduct%252Fx-1");
});
test("pas de lien de suivi : programme absent, sans liens profonds, marqueur inconnu, http", () => {
  const u = "https://www.lego.com/fr-be/product/x-1";
  for (const p of [undefined, { lien: "//bdt9.net/c/?si=1&ws=#SUB_ID#", liensProfonds: false }, { lien: "//bdt9.net/c/?si=1&ws=#AUTRE#", liensProfonds: true },
    { lien: "http://bdt9.net/c/?si=1", liensProfonds: true }, { lien: null, liensProfonds: true }]) assert.equal(suiviDaisycon(p)(u), u);
});
test("LEGO.com : pas de lien de secours hors flux, offres du flux gardées", async () => {
  const { lienRemunere, estRemunere, MERCHANTS } = await import("../config/merchants.mjs");
  const lego = MERCHANTS.find((m) => m.id === "lego");
  assert.equal(lienRemunere("lego", "https://www.lego.com/fr-be/product/x-1"), null);
  const flux = "https://bdt9.net/c/?si=18488&li=1798470&wi=458049&ws=&dl=link%3Fid%3Da%26offerid%3D1.2%26type%3D15%26murl%3Dhttps%253A%252F%252Fwww.lego.com%252Ffr-be%252Fproduct%252Fx-1";
  assert.equal(lienRemunere("lego", flux), flux);
  assert.equal(estRemunere("lego"), !lego.disabled);
});
test("Valhalla : lien de suivi vers la page du magasin", async () => {
  const { lienRemunere } = await import("../config/merchants.mjs");
  const l = lienRemunere("valhalla", "https://www.valhallaboardgames.nl/nl/azul-mini-nl.html");
  assert.match(l, /si=16834&.*wi=458049&.*dl=nl%2Fazul-mini-nl\.html$/);
});
