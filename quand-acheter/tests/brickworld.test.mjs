// Brickworld (scripts/brickworld.mjs) : node --test tests/brickworld.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { lire, numeroFiche } from "../scripts/brickworld.mjs";
import { estRemunere, lienRemunere } from "../config/merchants.mjs";
import { enNeerlandais, nomDe, offreNl, slugDe, urlDe } from "../config/langues.mjs";

const produit = (title, x = {}) => ({ id: 15854346568028, title, handle: "lego-x-60337", variants: [{ price: "159.99", available: true }], images: [{ src: "https://cdn.shopify.com/s/files/1/a/60337.png?v=1" }], ...x });
test("produit lu : nom, numéro, page en français, photo réduite", () => {
  assert.deepEqual(lire(produit("Train de voyageurs express - 60337")), { ref: "15854346568028", numero: "60337", name: "LEGO Train de voyageurs express 60337",
    url: "https://brickworld.be/fr/products/lego-x-60337", image: "https://cdn.shopify.com/s/files/1/a/60337.png?v=1&width=600", price: 159.99, inStock: true });
  assert.equal(lire(produit("LEGO® Bus londonien – 40220")).name, "LEGO Bus londonien 40220");
  assert.equal(lire(produit("Année du serpent -40707", { variants: [{ price: "12.00", available: false }], images: [] })).inStock, false);
});
test("écartés : occasion, sans numéro de set, sans prix", () => {
  assert.equal(lire(produit("Tower Bridge - Occasion - 10214")), null);
  assert.equal(lire(produit("Village Ewok - Seconde main - 10236")), null);
  assert.equal(lire(produit("Le Colisée - 10276", { handle: "colosseum-pre-loved-10276" })), null);
  assert.equal(lire(produit("Le Colisée - 10276", { tags: ["All", "Preloved"] })), null);
  assert.equal(lire(produit("Kylian Mbappé - edi004")), null);
  assert.equal(lire(produit("Amerigo Vespucci - Exclusif")), null);
  assert.equal(lire(produit("Vespa - 40517", { variants: [{ price: "0.00", available: true }] })), null);
});
test("numéro d'une fiche : un seul nombre à cinq chiffres dans le nom", () => {
  assert.equal(numeroFiche("LEGO City Trains 60337 Le Train De Voyageurs Express"), "60337");
  assert.equal(numeroFiche("Lego 40812, Décorations de bonhomme de neige (40812)"), "40812");
  assert.equal(numeroFiche("LEGO Technic Monster Jam Grave Digger"), null);
  assert.equal(numeroFiche("LEGO 10305 et 10332"), null);
});
test("lien payé : lien profond Awin vers la page du set", () => {
  assert.ok(estRemunere("brickworld"));
  assert.equal(lienRemunere("brickworld", "https://brickworld.be/fr/products/lego-x-60337"), "https://www.awin1.com/cread.php?awinmid=132015&awinaffid=3171293&ued=https%3A%2F%2Fbrickworld.be%2Ffr%2Fproducts%2Flego-x-60337");
});
test("wanneerkopen.com : fiche ouverte avec son nom néerlandais, page de la boutique en néerlandais", () => {
  const f = { id: "brickworld-15854346568028", merchant: "brickworld", name: "LEGO Casse-noix 40640", slug: "lego-casse-noix-40640-6568028", url: "https://brickworld.be/fr/products/lego-notenkraker-40640" };
  const db = { p: { [f.id]: ["LEGO Notenkraker 40640", ""] } };
  assert.equal(enNeerlandais(f, { p: {} }), false);
  assert.equal(enNeerlandais(f, db), true);
  assert.equal(nomDe(f, db), "LEGO Notenkraker 40640");
  assert.equal(slugDe(f, db), "lego-notenkraker-40640-6568028");
  assert.equal(urlDe(f, db), "https://brickworld.be/products/lego-notenkraker-40640");
  assert.equal(offreNl(f.url), "https://brickworld.be/products/lego-notenkraker-40640"); // son offre sur la fiche d'un autre magasin
});
