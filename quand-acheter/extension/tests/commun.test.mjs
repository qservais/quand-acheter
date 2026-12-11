// Correspondance (EAN, adresse) et seuils d'affichage.
import { test } from "node:test";
import assert from "node:assert/strict";
import { badge, cleAdresse, comparer, ean13, empreinte, euros, fichierAdresse, fichierEan, lienFiche, magasinDe } from "../src/commun.mjs";
const J = Date.parse("2026-12-09T15:00:00Z"), auj = "2026-12-09";
test("codes EAN", () => {
  assert.equal(ean13("195951379036"), "0195951379036"); assert.equal(ean13("00195951379036"), "0195951379036");
  assert.equal(ean13(" 4011905401751 "), "4011905401751"); assert.equal(ean13("12345"), null); assert.equal(ean13("0000000000000"), null); assert.equal(ean13(undefined), null);
});
test("adresses : même produit quelle que soit la langue ou le lien d'affiliation", () => {
  assert.equal(cleAdresse("https://www.coolblue.be/nl/product/986177/apple-airpods-5.html"), "coolblue:986177");
  assert.equal(cleAdresse("https://www.bol.com/be/nl/p/apple-airpods-5/9300000386682752/?bltgh=x"), null, "bol.com : l’extension ne s’y active plus (conditions bol)");
  assert.equal(cleAdresse("https://partner.bol.com/click/click?p=2&t=url&s=1&f=TXL&url=" + encodeURIComponent("https://www.bol.com/be/fr/p/x/9300000386682752/")), null);
  assert.equal(cleAdresse("https://www.awin1.com/cread.php?awinmid=1&awinaffid=2&ued=" + encodeURIComponent("https://www.coolblue.be/fr/produit/986177/x.html")), "coolblue:986177");
  assert.equal(cleAdresse("https://www.bol.com/nl/nl/p/x/9300000386682752/"), null, "bol.com Pays-Bas : autres prix");
  assert.equal(cleAdresse("https://www.coolblue.be/fr/ecouteurs"), null);
  assert.equal(cleAdresse("https://www.krefel.be/fr/p/123"), null, "Krëfel : seulement par EAN");
  assert.equal(cleAdresse("https://exemple.com/produit/1"), null);
  assert.equal(magasinDe("www.bol.com"), null); assert.equal(magasinDe("evil.com"), null);
});
test("fichiers partagés : 256 de chaque sorte, sans l'adresse ni le code en clair", () => {
  assert.match(fichierEan("0195951379036"), /^\/api\/ext\/e\/[0-9a-f]{2}\.json$/);
  assert.match(fichierAdresse("coolblue:986177"), /^\/api\/ext\/u\/[0-9a-f]{2}\.json$/);
  assert.equal(empreinte("coolblue:986177"), empreinte("coolblue:986177")); assert.notEqual(empreinte("a"), empreinte("b"));
  const n = new Set(Array.from({ length: 5000 }, (_, i) => empreinte(`bol:${9300000000000000 + i * 7919}`).slice(0, 2))).size;
  assert.ok(n > 250, `répartition des paquets : ${n}/256`);
});
const E = (...offres) => ["slug-fr", "slug-nl", 0, offres];
test("seuil : au moins 1 % ET 1 €, en stock, relevé récent", () => {
  // 500 € ici : il faut au moins 5 € d'écart (1 %).
  assert.equal(comparer(E(["bol", 496, 1, auj]), "coolblue", 500, J).etat, "meilleur");
  assert.deepEqual(comparer(E(["bol", 495, 1, auj]), "coolblue", 500, J), { etat: "moins-cher", offre: ["bol", 495, 1, auj], ecart: 5, ref: 500 });
  // 50 € ici : 1 % = 0,50 €, mais il faut au moins 1 €.
  assert.equal(comparer(E(["bol", 49.2, 1, auj]), "coolblue", 50, J).etat, "meilleur");
  assert.equal(comparer(E(["bol", 49, 1, auj]), "coolblue", 50, J).etat, "moins-cher");
  // Rupture de stock, magasin physique seulement, relevé trop ancien : pas signalé.
  assert.equal(comparer(E(["bol", 300, 0, auj]), "coolblue", 500, J).etat, "meilleur");
  assert.equal(comparer(E(["electrodepot", 300, 2, auj]), "coolblue", 500, J).etat, "meilleur");
  assert.equal(comparer(E(["bol", 300, 1, "2026-12-04"]), "coolblue", 500, J).etat, "meilleur");
  assert.equal(comparer(E(["bol", 300, 1, "2026-12-05"]), "coolblue", 500, J).etat, "moins-cher");
});
test("le magasin de la page n'est jamais comparé à lui-même ; le moins cher l'emporte", () => {
  const r = comparer(E(["coolblue", 400, 1, auj], ["vandenborre", 480, 1, auj], ["bol", 470, 1, auj]), "coolblue", 500, J);
  assert.equal(r.offre[0], "bol"); assert.equal(r.ecart, 30);
});
test("sans prix lisible sur la page : notre relevé du jour pour ce magasin, sinon rien", () => {
  assert.equal(comparer(E(["coolblue", 500, 1, auj], ["bol", 450, 1, auj]), "coolblue", null, J).ecart, 50);
  assert.equal(comparer(E(["coolblue", 500, 0, auj], ["bol", 450, 1, auj]), "coolblue", null, J), null);
  assert.equal(comparer(E(["bol", 450, 1, auj]), "krefel", null, J), null);
});
test("textes : montants, badge, lien vers notre fiche", () => {
  assert.equal(euros(499), "499 €"); assert.equal(euros(12.5), "12,50 €"); assert.equal(euros(1299), "1 299 €");
  assert.equal(badge(30), "−30€"); assert.equal(badge(130), "−130"); assert.equal(badge(4.6), "−5€");
  assert.equal(lienFiche(E(), false), "https://quandacheter.com/produit/slug-fr/?utm_source=extension");
  assert.equal(lienFiche(E(), true), "https://wanneerkopen.com/product/slug-nl/?utm_source=extension");
  assert.equal(lienFiche(["slug-fr", "", 0, []], true), "https://quandacheter.com/produit/slug-fr/?utm_source=extension");
});
