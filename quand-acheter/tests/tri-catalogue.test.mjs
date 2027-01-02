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
test("DreamLand : ses consoles deviennent des fiches, ni manette, ni lecteur, ni jouet ; un casque va dans son rayon", () => {
  const C = "Categorie > Jeux et multimédia > Consoles de jeux et accessoires > Consoles";
  const d = (nom, cat, p) => trier(M.dreamland, ["4000000000013", nom, "X", p, "https://www.dreamland.be/fr/produits/x/02314143", "https://i.test/a.jpg", cat, 1], ctx());
  range(d("PS5 Slim Console  Disc édition Slim - 1 TB", C, 649.99), "consoles");
  range(d("Switch manette OLED Rouge/Bleu", C, 349.99), "consoles");
  assert.notEqual(d("Playstation 5 Disc Drive", C, 79.99).etat, "candidat");
  assert.notEqual(d("Console de jeu Gabby et la maison magique", C, 20.99).etat, "candidat");
  assert.notEqual(d("Console Evercade VS home console - Premium Pack", C, 129).etat, "candidat");
  assert.notEqual(d("Manette Nintendo Switch 2 Pro", "Categorie > Jeux et multimédia > Consoles de jeux et accessoires > Accessoires", 189).etat, "candidat");
  range(d("Casque audio sans fil JBL Tune 530BT", "", 49), "ecouteurs-casques");
});

const dl = (nom, cat, p = 30, plus = {}) => trier(M.dreamland, ["4000000000013", nom, "X", p, "https://www.dreamland.be/fr/produits/x/02314143", "https://i.test/a.jpg", `Categorie > ${cat}`, 1], ctx(plus));
test("DreamLand : LEGO, jeux PS5 et Switch, jeux de société et puzzles deviennent des fiches", () => {
  const KITS = "Jeux de construction > Kits de construction", JV = "Jeux et multimédia > Jeux vidéo", PZ = "Jeux de société et puzzles > Puzzles > Puzzles pour adultes";
  const l = dl("21028 LEGO Architecture New York", KITS); range(l, "lego"); assert.equal(l.nom, "LEGO Architecture New York 21028");
  for (const n of ["Domino Express Amazing Looping Refresh", "LEGO Ninjago Cerf-volant GWP", "LEGO Classic value pack 10696+10698"]) assert.notEqual(dl(n, KITS).etat, "candidat", n);
  const pm = dl("71457 Playmobil Junior & Disney Le château de Cendrillon", KITS); range(pm, "coffrets-de-jeu"); assert.equal(pm.nom, "Playmobil Junior & Disney Le château de Cendrillon 71457");
  assert.notEqual(dl("71640 Playmobil Paardenset met stiften", KITS).etat, "candidat");
  range(dl("JBL Haut-parleur Bluetooth Flip 6 noir", "Musique > Radios, haut-parleurs et lecteurs de musique", 99), "enceintes"); assert.notEqual(dl("JBL Écouteurs", "Musique > Casques et accessoires", 55).etat, "candidat");
  range(dl("Nintendo Switch LEGO City Undercover NL/FR", JV), "jeux-video"); range(dl("PS5 Forspoken ANG/FR", JV), "jeux-video");
  for (const n of ["PS4 FIFA 23 FR", "Switch V-Rally 4 NL/FR Code in Box", "Switch Life is Strange Code In The Box ANG/FR", "Xbox Series X Starfield"]) assert.notEqual(dl(n, JV).etat, "candidat", n);
  range(dl("Dixit", "Jeux de société et puzzles > Jeux de société"), "jeux-de-societe");
  range(dl("Puzzle Running horses 1000pc", PZ), "puzzles"); assert.equal(dl("Jumbo Puzzel, DESTINY 25", PZ).etat, "hors-rayon");
});
test("DreamLand : figurines, poupées, peluches, véhicules et éveil ; le nom passe avant la catégorie, sans masque, batterie ni nom néerlandais", () => {
  const FIG = "Figurines et ensembles de jeux > Personnages et titres connus", POU = "Poupées, figurines et peluches > Poupées > Poupées de jeu", PEL = "Poupées, figurines et peluches > Peluches > Peluches célèbres", RC = "Véhicules et circuits de course > Voitures télécommandés et accessoires > Voitures RC", EV = "Jouets pour tout-petits > Jeux d'éveil";
  range(dl("Figurine Dragon Ball Limit Breaker 30cm", FIG), "figurines"); range(dl("BABY Born Poupée Eva 43cm", POU), "poupees"); range(dl("Squishmallows Yeti bleu 30cm", PEL), "peluches");
  range(dl("Exost RC Dust Storm", RC), "vehicules-jouets"); range(dl("Fisher Price Jouet pour bébé, Xylophone", EV), "jouets-eveil");
  range(dl("Sonic Peluche Mega Sonic", FIG), "peluches"); range(dl("Funko POP Disney Snow White", POU), "figurines"); range(dl("Cars Véhicule miniature en métal", FIG), "vehicules-jouets");
  for (const n of ["Spider-Man Feature Mask - Hulk", "Pokémon Power Bank Pikachu", "Minions transformatie kamer", "Houten boerderij"]) assert.notEqual(dl(n, FIG).etat, "candidat", n);
  assert.equal(dl("Animagic - Let's Glo Puddles - 937238 - Num Bleu - 937238 - Num Blue", PEL).nom, "Animagic - Let's Glo Puddles - Num Bleu");
  assert.equal(trier(M.dreamland, ["4000000000013", "Peluche Puddles", "X", 20, "https://www.dreamland.be/fr/produits/peluche-puddles/02392011_001", "https://i.test/a.jpg", `Categorie > ${PEL}`, 1], ctx()).id, "dreamland-02392011-001");
  assert.equal(dl("Mattel Peluche Minecraft 20cm - JMG98 - Blub - JMG98 - Blub", PEL).nom, "Mattel Peluche Minecraft 20cm - Blub");
});
test("DreamLand : un set LEGO déjà suivi sous son numéro (Brickworld, sans code-barres) n'a pas de seconde fiche", () => {
  const fiches = new Map([["brickworld-1", { id: "brickworld-1", category: "lego", name: "LEGO Le Colisée 10276" }]]);
  const t = dl("10276 LEGO Creator Expert Colisée", "Jeux de construction > Kits de construction", 499, { fiches }); assert.equal(t.etat, "set"); assert.equal(t.detail, "brickworld-1");
});
test("LG : nom remis en ordre, ni lot, ni nom néerlandais, ni prix aberrant ; fiche au code-barres", () => {
  const lg = (nom, cat, p = 999) => trier(M.lg, ["8806096000013", nom, "LG", p, "https://www.lg.com/be_fr/x/y/", "https://www.lg.com/a.jpg", cat, 1], ctx());
  const TV = "MS>TV/Audio/Video>TV>OLED evo", t = lg("65 pouces (164 cm) | LG OLED evo AI C6 | 4K Smart TV | 2026 - OLED65C68LA | LG BE_FR", TV);
  range(t, "televiseurs"); assert.equal(t.nom, "LG OLED65C68LA, 65 pouces (164 cm), OLED evo AI C6, 4K Smart TV, 2026"); assert.equal(t.id, "lg-8806096000013");
  for (const [n, c] of [["LG OLED evo AI C6 55 pouces & Barre de son DSC9S - OLED55C68LA.DSC9S | LG BE_FR", TV], ["11kg Wasmachine Wit | AI DD™ | LG NL - F4X5011THB | LG BE_FR", "HS>Appliance>Washer & Dryer>Front Loading Washing Machine"], ["Sound Suite M5 pied pour enceinte FS-M51 - FS-M51 | LG BE_FR", "MS>TV/Audio/Video>Sound Suite>Sound Suite Accessory"]]) assert.notEqual(lg(n, c).etat, "candidat", n);
  assert.equal(lg("Lave-linge 9 kg Blanc | Steam™ | LG BE - F4X5009THB | LG BE_FR", "HS>Appliance>Washer & Dryer>Front Loading Washing Machine", 949000).etat, "prix");
});
test("Acer : portables, PC et écrans ; ni garantie, ni accessoire, ni lot", () => {
  const ac = (nom, cat, p = 999) => trier(M.acer, ["4711121000016", nom, "", p, "https://store.acer.com/fr-be/x", "https://static2-ecemea.acer.com/a.jpg", cat, 1], ctx());
  const t = ac("Acer Aspire Go 15, AG15-72P, Ordinateur Portable, Intel Core 5, 16 Go RAM, 512 Go SSD, Intel Graphics, Windows 11 Home, Argent", "10% OFF PROMO"); range(t, "ordinateurs-portables");
  assert.equal(t.nom, "Acer Aspire Go 15, AG15-72P, Ordinateur Portable, Intel Core 5, 16 Go RAM, 512 Go SSD, Intel Graphics");
  range(ac("Acer KG0, KG270U P1, Écran gamer 27 pouces", "Monitors", 199), "ecrans");
  assert.notEqual(ac("4 ans Réparation en retour atelier | Écrans Gaming", "Accessories", 39).etat, "candidat"); assert.notEqual(ac("Acer Swift Air 14 Ordinateur portable", "AI PC Bundle").etat, "candidat");
});
// 2/01/2027 : LEGO 71453 et Playmobil 71453 se disputaient la fiche « dreamland-71453 ». 61 produits n'avaient pas de fiche, et le prix de l'un pouvait passer chez l'autre.
test("DreamLand : deux produits au même numéro de set ont chacun leur fiche, et une fiche créée garde son identifiant", () => {
  const L = (ean, nom, marque, fin) => [ean, nom, marque, 40, `https://www.dreamland.be/fr/produits/${fin}`, "https://i.test/a.jpg", "Categorie > Jeux de construction > Kits de construction", 1];
  const lego = L("5702017419237", "71453 LEGO Dreamzzz Izzie et Bunchu le lapin", "Lego", "71453-lego-dreamzzz/01700503"), playmo = L("4008789714534", "71453 Playmobil My Life Vacanciers", "PLAYMOBIL", "71453-playmobil-my-life/01764963");
  const fiches = new Map([["dreamland-71453", { id: "dreamland-71453", merchant: "dreamland", name: "Playmobil My Life Vacanciers 71453", category: "coffrets-de-jeu", gtin: "4008789714534", url: playmo[4] }]]);
  const a = trier(M.dreamland, playmo, ctx({ fiches })); assert.equal(a.etat, "fiche"); assert.equal(a.id, "dreamland-71453");
  const b = trier(M.dreamland, lego, ctx({ fiches })); assert.equal(b.etat, "candidat"); assert.equal(b.id, "dreamland-01700503");
});
