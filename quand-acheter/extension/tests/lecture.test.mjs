// Lecture des pages produit enregistrées (tests/pages : données structurées seulement, relevées une fois comme un visiteur).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { lireProduit, nombre } from "../src/lecture.mjs";
import { cleAdresse } from "../src/commun.mjs";
const page = (nom) => {
  const t = fs.readFileSync(new URL(`./pages/${nom}.html`, import.meta.url), "utf8");
  const adresse = t.match(/<!-- (\S+)/)[1], blocs = [...t.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  return { adresse, blocs, lu: lireProduit({ blocs, adresse }), cle: cleAdresse(adresse) };
};
const ATTENDU = {
  bol: { ean: "0195951379036", prix: 139, cle: "bol:9300000386682752" },
  vandenborre: { ean: "0195951379036", prix: 149, cle: "vandenborre:airpods-5" },
  alternate: { ean: "0195951379036", prix: 139.9, cle: "alternate:100221015" },
  gomibo: { ean: "0195949821967", prix: 849, cle: "gomibo:apple-iphone-16-eu/128go-noir" },
  maxizoo: { ean: "4008429068348", prix: 21.99, cle: "maxizoo:1172164" },
  mrbricolage: { ean: "4054278787213", prix: 279, cle: "mrbricolage:36693" },
  // Variantes : celle de l'adresse ouverte (activeVariant=1006438.0).
  zooplus: { ean: "4011905401751", prix: 24.99, cle: "zooplus:1006438.0" },
  // Pas de code EAN dans la page : le produit est retrouvé par son numéro dans l'adresse.
  coolblue: { ean: null, prix: 137, cle: "coolblue:986177" },
  dreamland: { ean: null, prix: 499.99, cle: "dreamland:01870725" },
};
for (const [nom, a] of Object.entries(ATTENDU)) test(`page ${nom}`, () => {
  const p = page(nom);
  assert.equal(p.lu?.ean ?? null, a.ean); assert.equal(p.lu?.prix, a.prix); assert.equal(p.cle, a.cle);
});
test("page de rayon (fourchette de prix, pas de produit) : rien à comparer", () => {
  const p = page("electrodepot-rayon");
  assert.equal(p.lu?.ean ?? null, null); assert.equal(p.lu?.prix ?? null, null); assert.equal(p.cle, null);
});
test("variantes sans moyen de choisir : pas de code deviné", () => {
  const v = (g, u) => ({ "@type": "Product", gtin13: g, url: u, offers: { price: 10, priceCurrency: "EUR" } });
  const b = JSON.stringify({ "@type": "ProductGroup", hasVariant: [v("4011905401751", "https://x.be/a"), v("4011905401744", "https://x.be/b")] });
  assert.equal(lireProduit({ blocs: [b], adresse: "https://x.be/c" })?.ean ?? null, null);
  assert.equal(lireProduit({ blocs: [b], adresse: "https://x.be/b" }).ean, "4011905401744");
});
test("devise étrangère ignorée, repli sur les balises meta", () => {
  assert.equal(lireProduit({ blocs: [JSON.stringify({ "@type": "Product", gtin13: "4011905401751", offers: { price: 10, priceCurrency: "USD" } })] }).prix, null);
  assert.deepEqual(lireProduit({ metas: { gtin: "4011905401751", prix: "12,50", devise: "EUR" } }), { ean: "4011905401751", prix: 12.5, dispo: null });
  assert.equal(lireProduit({ blocs: ["{pas du json"] }), null);
});
test("prix écrits de toutes les façons", () => {
  assert.equal(nombre("1.299,00"), 1299); assert.equal(nombre("1,299.00"), 1299); assert.equal(nombre("499.99"), 499.99);
  assert.equal(nombre("12,5"), 12.5); assert.equal(nombre("€ 1 299"), 1299); assert.equal(nombre(0), null); assert.equal(nombre("gratuit"), null);
});
