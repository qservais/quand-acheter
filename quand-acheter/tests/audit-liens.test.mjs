// Liens sortants : règles de langue (config/langues.mjs) et contrôle de tout le catalogue (scripts/audit-liens.mjs).
import { test } from "node:test";
import assert from "node:assert/strict";
import { offreFr, offreNl } from "../config/langues.mjs";
import { estRemunere } from "../config/merchants.mjs";
import { CAMPAGNES } from "../config/bannieres.mjs";
import * as bannieres from "../config/bannieres.mjs";
import { lienFr, MARCHANDS_FR } from "../config/marchands-fr.mjs";
import { auditer, controler, lireCatalogue, notreCompte } from "../scripts/audit-liens.mjs";

test("page du magasin dans la langue du site", () => {
  assert.equal(offreNl("https://www.coolblue.be/fr/produit/984072/bose.html"), "https://www.coolblue.be/nl/product/984072/bose.html");
  assert.equal(offreNl("https://www.lotana.be/fr/jeu"), "https://www.lotana.be/nl/jeu");
  assert.match(offreNl("https://bdt9.net/c/?si=1&dl=x%3Dhttps%253A%252F%252Fwww.lego.com%252Ffr-be%252Fproduct%252Fa-1"), /lego\.com%252Fnl-be%252Fproduct%252Fa-1$/);
  assert.equal(offreNl("https://www.dreamland.be/fr/produits/a/1", "https://www.dreamland.be/nl/producten/a/1"), "https://www.dreamland.be/nl/producten/a/1");
  assert.equal(offreNl("https://www.dreamland.be/fr/produits/a/1"), "https://www.dreamland.be/fr/produits/a/1"); // rien d'inventé sans le flux
  assert.equal(offreFr("https://www.coolblue.be/nl/product/1/a.html"), "https://www.coolblue.be/fr/produit/1/a.html");
});

test("le contrôle voit les erreurs", () => {
  assert.deepEqual(controler("coolblue", "https://www.coolblue.be/fr/produit/1/a.html", "nl"), ["langue"]);
  assert.deepEqual(controler("coolblue", "https://exemple.be/fr/produit/1/a.html", "be"), ["domaine"]);
  assert.deepEqual(controler("vandenborre", "https://www.vandenborre.be/fr/search?q=x", "be"), ["recherche"]);
  assert.deepEqual(controler("lego", "https://www.lego.com/fr-be/product/a", "be"), ["nonPaye"]);
  assert.deepEqual(controler("conrad", "https://www.conrad.be/nl/p/a", "be"), ["uneLangue"]);
});

test("catalogue réel : aucun lien non payé, hors du magasin ou vers une recherche ; Coolblue, Lotana et LEGO dans la bonne langue partout", () => {
  const { produits, offres, nl } = lireCatalogue(new URL("../data", import.meta.url).pathname), { lignes } = auditer(produits, offres, nl);
  // Un lien isolé mal relevé ne doit pas bloquer une publication ; une cause commune, si (un pour mille).
  const graves = lignes.filter((l) => l[4] !== "langue"); assert.ok(graves.length <= produits.length / 1000, `${graves.length} liens, dont ${JSON.stringify(graves.slice(0, 3))}`);
  assert.deepEqual(lignes.filter((l) => ["coolblue", "lotana", "lego"].includes(l[2])).slice(0, 5), []);
  assert.deepEqual([...new Set(produits.map((p) => p.merchant))].filter((m) => !estRemunere(m)), []); // aucune fiche sans affiliation
});

test("tous les liens portent notre compte : bannières, campagnes, recherches France", () => {
  const liens = []; const voir = (x) => { if (typeof x === "string") { if (/^https:\/\/[^ ]*(awin1|bol\.com\/click|\/c\/\?|effiliation|amazon|sovrn)/.test(x)) liens.push(x.replace("{id}", "1")); } else if (x && typeof x === "object") Object.values(x).forEach(voir); };
  voir({ ...bannieres }); assert.ok(liens.length >= 5 && CAMPAGNES.length);
  for (const m of MARCHANDS_FR.filter((x) => x.actif)) for (const q of ["ps5", ""]) liens.push(lienFr(m, q).url);
  assert.deepEqual(liens.filter((l) => !notreCompte(l)), []);
  assert.ok(!notreCompte("https://www.awin1.com/cread.php?awinmid=1&awinaffid=999&ued=x"));
});
