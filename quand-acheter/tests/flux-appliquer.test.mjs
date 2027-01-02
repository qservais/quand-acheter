// scripts/bol-flux-appliquer.mjs lancé sur des données fabriquées (QA_DONNEES) : codes-barres aux zéros de tête, prix de flux sans rapport
// avec la fiche, prix en doute non réécrit tant que le flux n'est pas relu, offers.json abîmé jamais réécrit. Aucun appel réseau.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { MERCHANTS } from "../config/merchants.mjs";

const SCRIPT = new URL("../scripts/bol-flux-appliquer.mjs", import.meta.url).pathname, awin = (id) => MERCHANTS.find((m) => m.id === id).awin;
const iso = (t) => new Date(t).toISOString(), J = iso(Date.now()).slice(0, 10), HIER = iso(Date.now() - 864e5).slice(0, 10), minute = (t) => iso(t).slice(0, 16) + "Z";

function monter() {
  const racine = fs.mkdtempSync(path.join(os.tmpdir(), "qa-flux-")), data = path.join(racine, "data"), flux = path.join(racine, "flux");
  fs.mkdirSync(path.join(data, "products"), { recursive: true }); fs.mkdirSync(flux);
  const fiche = (id, merchant, gtin, p, plus = {}) => fs.writeFileSync(path.join(data, "products", `${id}.json`), JSON.stringify({ id, slug: id, merchant, url: `https://exemple.test/${id}`, category: "enceintes", name: id, gtin, firstSeen: "2026-12-01", history: [{ d: HIER, p, s: 1 }], lastSeen: HIER, ...plus }));
  fiche("bol-0017817852470", "bol", "0017817852470", 88); // même produit que la fiche Coolblue, code écrit avec ses zéros
  fiche("coolblue-953959", "coolblue", "17817852470", 99);
  fiche("zooplus-1", "zooplus", "4000000000017", 27.39); // litière : le flux bol donne 0,90 € sous ce code
  fiche("coolblue-2", "coolblue", "5000000000025", 100);
  // Prix en doute (hausse de 87 %) noté il y a 30 minutes, d'après le relevé du flux d'il y a une heure.
  fiche("bol-4966376403073", "bol", "4966376403073", 101.18, { doubt: 188.99, doubtDay: J, doubtAt: minute(Date.now() - 30 * 6e4), seenAt: minute(Date.now() - 30 * 6e4), lastSeen: J });
  const vieille = (p) => ({ u: "https://exemple.test/offre", p, s: 1, d: HIER, h: [[HIER, p]] });
  fs.writeFileSync(path.join(data, "offers.json"), JSON.stringify({ seen: {}, map: {}, offers: { "zooplus-1": { bol: vieille(0.9), lego: vieille(25) }, "coolblue-2": { conrad: vieille(545) } } }));
  fs.writeFileSync(path.join(data, "bol.json"), "{}");
  const genere = iso(Date.now() - 36e5);
  fs.writeFileSync(path.join(flux, "bol-flux.json"), JSON.stringify({ genere, groupes: {}, p: { "17817852470": [90, "B", "https://www.bol.com/be/nl/p/enceinte/1/"], "4000000000017": [0.9, "B", "https://www.bol.com/be/nl/p/litiere/2/"], "4966376403073": [188.99, "B", "https://www.bol.com/be/nl/p/x/3/"] } }));
  fs.writeFileSync(path.join(flux, "awin-flux.json"), JSON.stringify({ genere, v: 2, flux: {}, p: { "05000000000025": { [awin("conrad")]: [545, 1, "https://www.conrad.be/x"], [awin("dreamland")]: [95, 1, "https://www.dreamland.be/y"], [awin("tink")]: [160, 1, "https://www.tink.be/p/lot"] }, "17817852470": { [awin("tink")]: [89, 1, "https://www.tink.be/p/enceinte"] } } }));
  const lancer = () => spawnSync(process.execPath, [SCRIPT, flux], { env: { ...process.env, QA_DONNEES: data }, encoding: "utf8" });
  const lire = (f) => JSON.parse(fs.readFileSync(path.join(data, f), "utf8")), brut = (id) => fs.readFileSync(path.join(data, "products", `${id}.json`), "utf8");
  return { data, lancer, lire, brut };
}

test("flux appliqués : zéros de tête, prix sans rapport écartés, doute laissé tel quel", () => {
  const { lancer, lire, brut } = monter(), doute = brut("bol-4966376403073"), r = lancer();
  assert.equal(r.status, 0, r.stderr);
  // Le code du flux n'a pas de zéros, celui de la fiche bol en a : elle reçoit quand même son prix, et la fiche Coolblue l'offre de bol.
  assert.deepEqual(lire("products/bol-0017817852470.json").history.at(-1), { d: J, p: 90, s: 1 });
  const o = lire("offers.json").offers;
  assert.equal(o["coolblue-953959"].bol.p, 90); assert.equal(o["coolblue-953959"].bol.u, "https://www.bol.com/be/fr/p/enceinte/1/");
  assert.deepEqual(lire("bol.json")["coolblue-953959"].h, [[J, 90]]);
  // 0,90 € contre 27,39 € : l'offre déjà posée s'en va, pas de courbe ; les offres des autres magasins ne bougent pas.
  assert.equal(o["zooplus-1"].bol, undefined); assert.equal(o["zooplus-1"].lego.p, 25); assert.equal(lire("bol.json")["zooplus-1"], undefined);
  // Flux Awin, code avec un zéro de plus : Dreamland à 95 € posé, Conrad à 545 € (contre 100 €) écarté.
  assert.equal(o["coolblue-2"].dreamland.p, 95); assert.equal(o["coolblue-2"].conrad, undefined);
  // tink : lot à 160 € écarté (plafond de 1,5 fois le prix de la fiche), produit seul à 89 € posé.
  assert.equal(o["coolblue-2"].tink, undefined); assert.equal(o["coolblue-953959"].tink.p, 89);
  assert.match(r.stdout, /3 prix écartés/); assert.match(r.stdout, /zooplus-1 : bol 0\.9 € contre 27\.39 €/);
  // Doute noté après ce relevé du flux : la fiche n'est pas réécrite (ni son heure, ni une confirmation par le même relevé).
  assert.equal(brut("bol-4966376403073"), doute);
  // Second passage, flux non relu : aucune fiche ne change.
  const avant = brut("bol-0017817852470"), offres = JSON.stringify(lire("offers.json")), r2 = lancer();
  assert.equal(r2.status, 0, r2.stderr); assert.equal(brut("bol-0017817852470"), avant); assert.equal(brut("bol-4966376403073"), doute); assert.equal(JSON.stringify(lire("offers.json")), offres);
});

test("offers.json abîmé : arrêt, le fichier n'est pas réécrit", () => {
  const { data, lancer } = monter(), f = path.join(data, "offers.json"); fs.writeFileSync(f, '{"seen":{},"offers":{"zooplus-1":{"lego":');
  const r = lancer();
  assert.notEqual(r.status, 0); assert.match(r.stderr, /offers\.json est illisible/);
  assert.equal(fs.readFileSync(f, "utf8"), '{"seen":{},"offers":{"zooplus-1":{"lego":'); assert.equal(fs.existsSync(`${f}.tmp`), false);
});

test("page néerlandaise du flux : gardée sur l'offre, et sur la fiche Vanden Borre qui n'en avait pas", () => {
  const { data, lancer, lire } = monter(), F = path.join(path.dirname(data), "flux", "awin-flux.json"), x = JSON.parse(fs.readFileSync(F, "utf8"));
  fs.writeFileSync(path.join(data, "products", "vandenborre-5000000000032.json"), JSON.stringify({ id: "vandenborre-5000000000032", slug: "v", merchant: "vandenborre", url: "https://www.vandenborre.be/fr/tv/v", category: "enceintes", name: "v", gtin: "5000000000032", firstSeen: HIER, history: [{ d: HIER, p: 50, s: 1 }], lastSeen: HIER }));
  x.p["5000000000025"] = { [awin("dreamland")]: [95, 1, "https://www.dreamland.be/fr/produits/y/1", "https://www.dreamland.be/nl/producten/y/1"] }; delete x.p["05000000000025"];
  x.p["5000000000032"] = { [awin("vandenborre")]: [50, 1, "https://www.vandenborre.be/fr/tv/v", "https://www.vandenborre.be/tv/v?x=1"] };
  fs.writeFileSync(F, JSON.stringify(x)); const r = lancer(); assert.equal(r.status, 0, r.stderr);
  const o = lire("offers.json").offers["coolblue-2"].dreamland; assert.equal(o.u, "https://www.dreamland.be/fr/produits/y/1"); assert.equal(o.n, "https://www.dreamland.be/nl/producten/y/1");
  assert.deepEqual(lire("nl.json").p["vandenborre-5000000000032"], [null, "tv/v"]);
});

test("DreamLand sur wanneerkopen.com : seulement avec son nom et sa page néerlandais, donnés par les flux", async () => {
  const { surSiteNl, urlDe } = await import("../config/langues.mjs");
  const { data, lancer, lire } = monter(), F = path.join(path.dirname(data), "flux", "awin-flux.json"), x = JSON.parse(fs.readFileSync(F, "utf8")), NL = path.join(data, "nl.json");
  const r = { id: "dreamland-00000001", slug: "d", merchant: "dreamland", url: "https://www.dreamland.be/fr/produits/d/00000001", category: "poupees", name: "Poupée", gtin: "5000000000032", firstSeen: HIER, history: [{ d: HIER, p: 50, s: 1 }], lastSeen: HIER };
  fs.writeFileSync(path.join(data, "products", `${r.id}.json`), JSON.stringify(r)); fs.writeFileSync(NL, JSON.stringify({ rayons: {}, p: { [r.id]: ["Pop", ""] } }));
  assert.equal(surSiteNl(r, lire("nl.json")), false); assert.equal(surSiteNl(r, { p: { [r.id]: [null, "nl/producten/d/00000001"] } }), false);
  x.p["5000000000032"] = { [awin("dreamland")]: [50, 1, r.url, "https://www.dreamland.be/nl/producten/d/00000001?x=1"] };
  fs.writeFileSync(F, JSON.stringify(x)); const t = lancer(); assert.equal(t.status, 0, t.stderr);
  assert.deepEqual(lire("nl.json").p[r.id], ["Pop", "nl/producten/d/00000001"]); assert.equal(surSiteNl(r, lire("nl.json")), true);
  assert.equal(urlDe(r, lire("nl.json")), "https://www.dreamland.be/nl/producten/d/00000001");
});

test("code-barres attaché par bol à une autre annonce : ni prix sur la fiche bol, ni offre ailleurs", () => {
  const { data, lancer, lire } = monter(), F = path.join(path.dirname(data), "flux", "bol-flux.json"), x = JSON.parse(fs.readFileSync(F, "utf8")), pull = "https://www.bol.com/be/nl/p/penn-ink-sweater-bruin-dames-maat-s/9300000000000/";
  const fiche = (id, merchant, gtin) => fs.writeFileSync(path.join(data, "products", `${id}.json`), JSON.stringify({ id, slug: id, merchant, url: "https://www.bol.com/be/fr/p/penn-ink-pull-marron/9300000000000/", category: "powerbanks", name: "Fresh 'N Rebel 5000 Magn Dreamy Lilac", gtin, firstSeen: HIER, history: [{ d: HIER, p: 30, s: 1 }], lastSeen: HIER }));
  fiche("bol-5000000000049", "bol", "5000000000049"); fiche("vandenborre-5000000000056", "vandenborre", "5000000000056");
  const o = lire("offers.json"); o.offers["vandenborre-5000000000056"] = { bol: { u: pull, p: 29, s: 1, d: HIER, h: [[HIER, 29]] } }; fs.writeFileSync(path.join(data, "offers.json"), JSON.stringify(o));
  x.p["5000000000049"] = [29.99, "P", pull]; x.p["5000000000056"] = [34.99, "B", pull]; fs.writeFileSync(F, JSON.stringify(x));
  const r = lancer(); assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(lire("products/bol-5000000000049.json").history, [{ d: HIER, p: 30, s: 1 }]);
  assert.equal(lire("offers.json").offers["vandenborre-5000000000056"].bol, undefined); assert.equal(lire("bol.json")["vandenborre-5000000000056"], undefined);
  assert.match(r.stdout, /2 codes-barres attachés par bol à un autre produit/);
});

test("plafond du jour : DreamLand a le sien, ses fiches n'attendent pas derrière Vanden Borre et ne lui prennent pas sa place", () => {
  const { data, lancer } = monter(), i = "https://i.test/a.jpg", C = "Categorie > Jeux et multimédia > Consoles de jeux et accessoires > Consoles";
  fs.writeFileSync(path.join(path.dirname(data), "flux", "catalogue.json"), JSON.stringify({ genere: iso(Date.now() - 36e5), c: {
    [awin("vandenborre")]: [["4000000000013", "NOVY D 949", "Novy", 899, "https://www.vandenborre.be/fr/hotte/novy-d-949", i, "", 1]],
    [awin("dreamland")]: [["0711719021247", "PS5 Slim Console  Disc édition Slim - 1 TB", "Sony", 649.99, "https://www.dreamland.be/fr/produits/ps5/02314143", i, C, 1],
      ["5702017417059", "60337 LEGO City Le train", "Lego", 159, "https://www.dreamland.be/fr/produits/train/02314144", i, "Categorie > Jeux de construction > Kits de construction", 1]] } }));
  process.env.FLUX_NOUVELLES = "1"; process.env.FLUX_RARES = "1"; process.env.FLUX_SOLDES = "0"; const r = lancer(); for (const k of ["FLUX_NOUVELLES", "FLUX_RARES", "FLUX_SOLDES"]) delete process.env[k]; assert.equal(r.status, 0, r.stderr);
  const p = JSON.parse(fs.readFileSync(path.join(data, "products", "dreamland-02314143.json"), "utf8"));
  assert.equal(p.category, "consoles"); assert.equal(p.name, "Sony PlayStation 5 Slim, Édition Disque, 1 To");
  assert.equal(fs.existsSync(path.join(data, "products", "vandenborre-4000000000013.json")), true);
  assert.equal(fs.existsSync(path.join(data, "products", "dreamland-02314144.json")), false); // plafond de DreamLand atteint
});

test("soldes : les produits sans fiche qui ont baissé depuis la veille passent d'abord, avec leur prix d'avant", () => {
  const { data, lancer, lire } = monter(), flux = path.join(path.dirname(data), "flux"), u = (n) => `https://www.coolblue.be/fr/produit/${n}/x.html`;
  const l = (n, ean, p) => [ean, `Sony WH-${n} Casque`, "Sony", p, u(n), "https://image.coolblue.be/max/2048x2048/products/1", "casques audios", 1];
  fs.writeFileSync(path.join(flux, "catalogue.json"), JSON.stringify({ genere: iso(Date.now() - 36e5), c: { [awin("coolblue")]: [l(900001, "4548736132610", 200), l(900002, "4548736132580", 150)] }, nl: {} }));
  fs.writeFileSync(path.join(data, "avant-soldes.json"), JSON.stringify({ d: HIER, p: { "coolblue-900001": 200, "coolblue-900002": 200 } }));
  process.env.FLUX_NOUVELLES = "0"; const r = lancer(); delete process.env.FLUX_NOUVELLES; // plafond du jour atteint : seul le produit soldé passe
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(lire("products/coolblue-900002.json").history, [{ d: HIER, p: 200, s: 1 }, { d: J, p: 150, s: 1 }]);
  assert.equal(fs.existsSync(path.join(data, "products", "coolblue-900001.json")), false);
});

test("tout le catalogue entre en un passage : ni plafond du jour, ni plafond par rayon (demande de Quentin, 1/01/2027)", () => {
  const { data, lancer } = monter(), flux = path.join(path.dirname(data), "flux"), N = 650;
  const l = Array.from({ length: N }, (_, i) => [`40000${String(i).padStart(8, "0")}`, `Sony WH-${910000 + i} Casque`, "Sony", 200, `https://www.coolblue.be/fr/produit/${910000 + i}/x.html`, "https://image.coolblue.be/max/2048x2048/products/1", "casques audios", 1]);
  fs.writeFileSync(path.join(flux, "catalogue.json"), JSON.stringify({ genere: iso(Date.now() - 36e5), c: { [awin("coolblue")]: l }, nl: {} }));
  const r = lancer(); assert.equal(r.status, 0, r.stderr);
  assert.equal(fs.readdirSync(path.join(data, "products")).filter((f) => f.startsWith("coolblue-91")).length, N);
});
