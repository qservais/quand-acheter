// Moteur de la recherche (src/lib/resultats.ts) sur un petit catalogue fabriqué. Mesure sur le vrai catalogue : scripts/audit-recherche.mjs.
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import "../scripts/charge-ts.mjs";
import { budget, MOTS_RAYON } from "../config/mots-recherche.mjs";
const { chercher, ouvrirCodes, ouvrirIndex, preparer } = await import("../src/lib/resultats.ts");
const { court, long } = await import("../src/lib/index-recherche.ts");
const P = [ // nom, rayon, prix, marque, code-barres, référence, groupe
  ["Apple iPhone 17 Pro Max 256 Go Noir", "smartphones", 1255, "Apple", "195950000001", "MFYN4ZD/A"], ["Apple iPhone 17 256 Go Noir", "smartphones", 983, "Apple", "195950000002", "MG6K4ZD/A"],
  ["Samsung Galaxy S26 256 Go Bleu", "smartphones", 899, "Samsung", "8806090000001", "SM-S942BZBGEUB"], ["Xiaomi Redmi 15 128 Go", "smartphones", 149, "Xiaomi", "", ""],
  ["Bosch SMS4HVI33E", "lave-vaisselle", 499, "Bosch", "4242000000001", "SMS4HVI33E"], ["Miele WWD 120 WCS", "lave-linge", 999, "Miele", "4002000000001", ""], ["Beko B3W5841W", "lave-linge", 379, "Beko", "", ""],
  ["Samsung 55 pouces QLED 2026", "televiseurs", 449, "Samsung", "8806090000002", "QE55Q7F"], ["Xiaomi TV Stick 4K", "lecteurs-multimedia", 49, "Xiaomi", "", ""],
  ["Nintendo Switch 2", "consoles", 469, "Nintendo", "0045496000001", ""], ["Nintendo Switch 2 Sports", "jeux-video", 49, "Nintendo", "", ""], ["PlayStation 5 Pro", "consoles", 799, "Sony", "", ""],
  ["Sony WH-1000XM5 Noir", "ecouteurs-casques", 249, "Sony", "4548730000001", "WH1000XM5B.CE7"], ["JBL Tune 510BT casque Bluetooth", "ecouteurs-casques", 39, "JBL", "", ""], ["Bureau assis debout 120 cm", "bureaux", 199, "", "", ""], ["LG UltraGear 27 pouces", "ecrans", 219, "LG", "", ""],
  ["Casserole Tefal 20 cm", "poeles-casseroles", 29, "Tefal", "", ""], ["Duroflame Pellet 6 kW", "poeles", 1499, "", "", ""], ["Kobo Clara Colour", "liseuses", 169, "Kobo", "", ""]];
const rayons = [...new Set(P.map((p) => p[1]))], marques = [...new Set(P.map((p) => p[3]))], v = "abc";
const db = ouvrirIndex({ v, rayons, slugs: rayons, marques, pages: [], lignes: P.map(([n, r, p, m]) => [n, court(n, `${n.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-1`), p, rayons.indexOf(r), 2, "", "", marques.indexOf(m), 0]) });
const idx = preparer(db), fichier = { v, eans: P.map((p) => p[4].replace(/^0+/, "")).join(), refs: P.map((p) => p[5]).join("|") }, codes = ouvrirCodes(fichier, db);
const va = (q, c = codes) => chercher(q, db, idx, c), tete = (q) => va(q).list[0]?.name;
test("un code-barres donne le produit, avec ou sans zéro de tête", () => {
  for (const q of ["045496000001", "0045496000001", "45496000001", " 0045496 000001 "]) { const r = va(q); assert.equal(r.list.length, 1, q); assert.equal(r.list[0].name, "Nintendo Switch 2"); }
});
test("un code-barres inconnu ne donne rien, jamais un produit approchant", () => { const r = va("9999999999994"); assert.equal(r.list.length, 0); assert.equal(r.exact, false); });
test("une référence exacte place son produit en tête, quelle que soit sa ponctuation", () => {
  for (const [q, n] of [["MG6K4ZD/A", "Apple iPhone 17 256 Go Noir"], ["mg6k4zda", "Apple iPhone 17 256 Go Noir"], ["SM-S942B", "Samsung Galaxy S26 256 Go Bleu"], ["SMS4HVI33E", "Bosch SMS4HVI33E"], ["WH-1000XM5", "Sony WH-1000XM5 Noir"]]) assert.equal(tete(q), n, q);
});
test("les codes ne sont demandés que s'ils changent la réponse", () => {
  assert.equal(va("MG6K4ZD/A", null).attendCodes, true); assert.equal(va("45496000001", null).attendCodes, true);
  for (const q of ["iphone 17", "casque", "lave linge moins de 400 €"]) assert.equal(va(q, null).attendCodes, false, q);
});
test("codes d'une autre publication : ignorés", () => assert.equal(ouvrirCodes({ ...fichier, v: "autre" }, db), null));
test("le rayon désigné passe devant un nom qui contient le mot", () => {
  assert.equal(va("tv").list[0].c, "televiseurs"); assert.equal(va("machine à laver").list[0].c, "lave-linge"); assert.equal(va("nintendo switch 2").list[0].c, "consoles");
  assert.equal(va("poêle à pellets").list[0].c, "poeles"); assert.equal(va("vaatwasser bosch").list[0].name, "Bosch SMS4HVI33E");
});
test("phrases : les mots d'usage ne bloquent pas la recherche", () => {
  assert.equal(va("je cherche un casque pour le sport").list[0].c, "ecouteurs-casques"); assert.equal(va("un écran 27 pouces pour le bureau").list[0].c, "ecrans"); assert.equal(tete("bureau"), "Bureau assis debout 120 cm");
});
test("le budget filtre, en français et en néerlandais", () => {
  for (const q of ["lave-linge moins de 400 €", "wasmachine onder 400 euro"]) assert.deepEqual(va(q).list.map((i) => i.name), ["Beko B3W5841W"], q);
  assert.deepEqual([budget("frigo entre 300 et 500 €"), budget("laptop tussen 1.000 en 1.500 euro")].map((b) => [b.min, b.max]), [[300, 500], [1000, 1500]]);
  for (const q of ["iphone 17 pro max 256", "ssd 2 to", "tv 55 pouces"]) assert.deepEqual(budget(q), { q, min: 0, max: 0 }, q);
});
test("fautes de frappe", () => { assert.match(tete("ifone 17"), /iPhone 17/); assert.match(tete("samsumg galaxy"), /Galaxy/); });
test("gamme demandée avant ses voisines", () => assert.equal(tete("iphone 17"), "Apple iPhone 17 256 Go Noir"));
test("produit absent du catalogue : le plus proche, annoncé comme tel", () => { const r = va("kindle paperwhite"); assert.equal(r.exact, false); assert.equal(r.list[0].c, "liseuses"); assert.equal(va("zzqxw").list.length, 0); });
test("adresse reconstruite à l'identique, même quand le nom a changé depuis", () => {
  for (const [n, s] of [["Koelkast Smeg FAB10", "koelkast-smeg-fab10-123"], ["Koelkast Smeg FAB10 wit", "koelkast-smeg-rood-123"], ["Écran LG", "moniteur-lg-9"], ["abc", "abcd-1"]]) assert.equal(long(n, court(n, s)), s);
});
test("chaque expression de rayon vise un rayon qui existe", async () => {
  const { CATEGORIES } = await import("../config/categories.mjs"), s = new Set(CATEGORIES.map((c) => c.slug)); for (const [r] of MOTS_RAYON) assert.ok(s.has(r), r);
});
test("100 requêtes de référence au moins par langue", () => { for (const l of ["fr", "nl"]) assert.ok(readFileSync(new URL(`./recherche/${l}.txt`, import.meta.url), "utf8").split("\n").filter((x) => x && x[0] !== "#").length >= 100, l); });
test("suite d'un grand rayon : jamais un « plus bas » au-dessus du prix affiché", async () => {
  const { cartesRayon, DANS_LA_PAGE, suiteRayon } = await import("../src/lib/cartes-rayon.ts"), n = cartesRayon("refrigerateurs").cartes.length, l = suiteRayon("refrigerateurs");
  assert.equal(l.length, Math.max(0, n - DANS_LA_PAGE + 3)); for (const x of l) assert.ok(x[10] < x[3], x[0]);
});

test("un nombre lu comme une cote, ou un autre numéro de modèle, ne répond pas à « iphone 17 »", async () => {
  const { chercher, preparer } = await import("../src/lib/resultats.ts"), f = (name, slug) => ({ name, slug, price: "", cat: "Smartphones", type: "", c: "smartphones", stock: true, sur: true, img: "", via: "", p: 500, b: "Apple", d: 0 });
  const db = { v: "", pages: [], items: [f("Apple iPhone 13 Pro Max 17, 128Go", "a"), f("Apple iPhone 12 Pro Max, 17 cm", "b"), f("Apple iPhone 17 Pro Max 256 Go", "c")] };
  assert.deepEqual(chercher("iphone 17 pro max", db, preparer(db)).list.map((x) => x.slug), ["c"]);
});
test("filtres : une fiche traduite se lit sous son nom d'origine, puis sous son nom affiché", async () => {
  const { facing } = await import("../src/lib/facings/index.ts"), { etiquettes } = await import("../src/lib/facings/types.ts"), f = facing("refrigerateurs");
  const fr = { id: "x1", name: "Smeg C3170NE", url: "https://www.vandenborre.be/fr/frigo-congelateur-encastrable/smeg-c3170ne", category: "refrigerateurs" };
  const e = etiquettes(f, "refrigerateurs", fr); assert.match(e, /gabarit:combi/); assert.match(e, /pose:enc/);
  assert.equal(etiquettes(f, "refrigerateurs", { ...fr, id: "x2", name: "Smeg inbouw koelkast", url: "https://www.vandenborre.be/nl/inbouw-koelkast/smeg", nomFr: fr.name, urlFr: fr.url }), e);
});
test("site néerlandais : « pouces » devient « inch » sans qu'un nombre seul passe pour une taille", () => {
  const src = readFileSync(new URL("../scripts/nl.mjs", import.meta.url), "utf8"), corps = src.match(/^const regex = (.*?)\.replace\(SEG/m)[1], regex = new Function(`return ${corps}`)();
  const r = new RegExp(regex("^(\\d{2}) ?(?:pouces?\\b|\")$")); assert.ok(r.test("55 inch")); assert.ok(r.test("55 pouces")); assert.ok(!r.test("55")); assert.ok(!r.test("55 "));
});
