// scripts/tri-catalogue.mjs : ce que devient chaque ligne du catalogue belge. Cas réels relevés dans les flux du 1/01/2027 (audit V3).
import { test } from "node:test";
import assert from "node:assert/strict";
import { MERCHANTS } from "../config/merchants.mjs";
import { trier } from "../scripts/tri-catalogue.mjs";
const M = Object.fromEntries(MERCHANTS.map((m) => [m.id, m])), V = "https://www.vandenborre.be/fr/", C = "https://www.coolblue.be/fr/produit/";
const ctx = (plus = {}) => ({ fiches: new Map(), pris: new Map(), rejet: new Set(), ...plus });
const vdb = (nom, adresse, p = 500, plus = {}) => trier(M.vandenborre, ["4000000000013", nom, "X", p, `${V}${adresse}/x`, "https://i.test/a.jpg", "", 1], ctx(plus));
const cb = (nom, cat, p = 500, plus = {}) => trier(M.coolblue, ["4000000000013", nom, "X", p, `${C}123456/x.html`, "https://i.test/a.jpg", cat, 1], ctx(plus));
const range = (t, k) => { assert.equal(t.etat, "candidat", `${t.etat} ${t.detail ?? ""}`); assert.equal(t.rayon, k); };

test("Vanden Borre : l'adresse range le produit, même quand son nom ne dit rien", () => {
  range(vdb("NOVY D 949", "hotte"), "hottes");
  range(vdb("HP OmniBook 3 (17-DO0048NBX) AMD Ryzen 7", "laptop-tablette-pc-ou-hybride-convertible"), "ordinateurs-portables");
  range(vdb("AEG HK634030FB", "taque-vitroceramique"), "taques");
  range(vdb("EPSON T1004 YELLOW", "cartouche-d-encre", 20.99), "cartouches-encre");
});
test("Vanden Borre : ni accessoire, ni étui, ni prix sous le minimum du rayon", () => {
  assert.equal(vdb("SAMSUNG FS22TA", "autres-accessoires-tv").etat, "accessoire");
  assert.equal(vdb("APPLE SMART FOLIO FOR IPAD MINI", "housse-tablette-apple").etat, "hors-rayon");
  assert.equal(vdb("JUST IN CASE MAGAIR KEY.CASE IPAD11", "clavier-pour-tablette").etat, "hors-rayon");
  assert.equal(vdb("PROLINE PTB500", "blenders", 19.95).etat, "prix-minimum");
});
test("Coolblue : sa catégorie passe avant les mots du nom", () => {
  range(cb("HP OmniStudio X Next Gen AI PC 27-cx0971nb AZERTY", "PC de bureau", 1419), "pc-bureau");
  range(cb("HyperX Alpha Casque Gamer", "casques gamer", 69), "casques-gaming");
  range(cb("Roborock RockNeo Q105", "robots-tondeuses", 799), "tondeuses-gazon");
  range(cb("Eufy Video Doorbell 2K", "sonnettes", 114), "cameras-surveillance");
  for (const [nom, cat] of [["Apple Smart Folio iPad Air 11 Pouces", "étuis pour tablettes"], ["Vogel's Comfort 3465 OLED", "supports TV"], ["Jura Pack d'Entretien Série WE 1 an", "nettoyants pour machines à café"], ["DJI Osmo Mobile 8 Pro", "gimbals"], ["ACT USB-C Dual 4K Écran PC Station d'Accueil", "stations d'accueil pour ordinateurs portables"]]) assert.equal(cb(nom, cat).etat, "hors-rayon", nom);
});
test("catégorie à deux rayons : le nom tranche, sinon le rayon par défaut", () => {
  range(cb("Bosch Unlimited Serie 6 BBS611BSC", "aspirateurs", 209), "aspirateurs-balais");
  range(cb("AEG AB51C1GG 5000 Clean", "aspirateurs", 125), "aspirateurs-traineaux");
  range(vdb("LENOVO LEGION GO S 8APU1 1TB WH", "ordinateur-portable-gamer", 1299), "consoles");
  range(vdb("LENOVO LOQ 15AHP11 RTX5050", "ordinateur-portable-gamer", 1199), "ordinateurs-portables");
});
test("lots : écartés, mais pas « 12Go + 512Go », « Wi-Fi + 5G », un objectif ou un PC de bureau dans leur rayon", () => {
  range(vdb("XIAOMI 17 12Go + 512Go NOIR", "smartphone", 899), "smartphones");
  range(vdb("APPLE IPAD AIR 11 WI-FI + 5G 128GB", "apple-ipad", 799), "tablettes");
  range(cb("Canon RF 50mm f/1.8 STM", "objectifs", 219), "objectifs");
  range(cb("HP OMEN 35L Desktop GT16", "PC de bureau", 1999), "pc-bureau");
  range(cb("Seagate Expansion Desktop 8 To", "disques durs externes HDD", 189), "stockage");
  range(cb("Tefal Ingenio Set 10 pièces", "poêles", 120), "poeles-casseroles");
  range(cb("Logitech MK650 Set Clavier et Souris AZERTY", "sets clavier et souris", 70), "claviers-souris");
  for (const nom of ["Apple iPhone 16 128 Go Noir + Coque", "Lot de 2 Dell U2422H", "2x Dell U2422H"]) assert.equal(cb(nom, "téléphones portables").etat, "lot", nom);
  // Nom sans catégorie du marchand : les mots d'un PC de bureau ou d'un objectif restent écartés des autres rayons.
  assert.notEqual(cb("HP OMEN 35L Desktop", "").etat, "candidat");
});
test("adresse déjà refusée par le relevé des pages : sans effet quand le marchand donne le rayon", () => {
  const rejet = new Set([`${C}123456/x.html`]);
  range(cb("Acer Aspire C27 AZERTY", "PC de bureau", 899, { rejet }), "pc-bureau");
  assert.equal(cb("Oral-B iO 9 Noir", "", 200, { rejet }).etat, "rejet");
});
test("un état et un seul par ligne : fiche, offre ailleurs, rupture, marchand sans création", () => {
  assert.equal(cb("x", "frigos", 500, { fiches: new Map([["coolblue-123456", {}]]) }).etat, "fiche");
  const o = cb("x", "frigos", 500, { pris: new Map([["4000000000013", "bol-4000000000013"]]) }); assert.equal(o.etat, "offre"); assert.equal(o.detail, "bol-4000000000013");
  assert.equal(trier(M.coolblue, ["4000000000013", "x", "X", 500, `${C}123456/x.html`, "i", "frigos", 0], ctx()).etat, "rupture");
  assert.equal(trier(M.coolblue, ["4000000000013", "x", "X", 500, `${C}123456/x.html`, "", "frigos", 1], ctx()).etat, "sans-photo");
  assert.equal(trier(M.vandenborre, ["12", "x", "X", 500, `${V}hotte/x`, "i", "", 1], ctx()).etat, "code-barres");
  const sans = MERCHANTS.find((m) => m.sansCreation && !m.creerDans && m.productUrl && !m.disabled); if (sans) assert.equal(trier(sans, ["4000000000013", "x", "X", 5, "https://faux.test/", "i", "", 1], ctx()).etat, "adresse");
  assert.equal(trier(undefined, ["1", "x", "X", 5, "u", "i", "", 1], ctx()).etat, "non-branche");
});
test("DreamLand : ses consoles deviennent des fiches, ni manette, ni lecteur, ni jouet ; les autres rayons restent fermés", () => {
  const C = "Categorie > Jeux et multimédia > Consoles de jeux et accessoires > Consoles";
  const d = (nom, cat, p) => trier(M.dreamland, ["4000000000013", nom, "X", p, "https://www.dreamland.be/fr/produits/x/02314143", "https://i.test/a.jpg", cat, 1], ctx());
  range(d("PS5 Slim Console  Disc édition Slim - 1 TB", C, 649.99), "consoles");
  range(d("Switch manette OLED Rouge/Bleu", C, 349.99), "consoles");
  assert.notEqual(d("Playstation 5 Disc Drive", C, 79.99).etat, "candidat");
  assert.notEqual(d("Console de jeu Gabby et la maison magique", C, 20.99).etat, "candidat");
  assert.notEqual(d("Console Evercade VS home console - Premium Pack", C, 129).etat, "candidat");
  assert.notEqual(d("Manette Nintendo Switch 2 Pro", "Categorie > Jeux et multimédia > Consoles de jeux et accessoires > Accessoires", 189).etat, "candidat");
  assert.equal(d("Casque audio sans fil JBL Tune 530BT", "", 49).etat, "rayon-refuse");
});
