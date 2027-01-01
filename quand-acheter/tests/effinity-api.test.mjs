// scripts/effinity-api.mjs : passage de l'ancienne à la nouvelle API d'Effinity, sans réseau.
import { test } from "node:test";
import assert from "node:assert/strict";
import { listeFlux, marchandDuFlux } from "../scripts/effinity-api.mjs";
const CLE = "cle/secrete", M = [{ id: "costway", effinity: "660025775", origin: "https://www.costway.fr" }];
const rep = (status, corps) => ({ status, text: async () => (typeof corps === "string" ? corps : JSON.stringify(corps)) });
const v2 = { feeds: [{ id_affilieur: 660025775, nomprogramme: "Costway", url_affilieur: "https://www.costway.fr", code: "https://products.effinity.fr/a", id_compteur: 1 }] };
const ligne = (n) => ({ merchantId: n, linkName: "Flux", merchantUrl: "https://costway.fr/", trackedLink: `https://products.effinity.fr/${n}?k=${CLE}` });
const faux = (a, b) => async (u) => { const r = u.includes("apiv2") ? a : b(Number(new URL(u).searchParams.get("page"))); if (!r) throw new TypeError("fetch failed"); return r; };
const pages = (p) => rep(200, { data: [ligne(p)], pagination: { lastPage: 2 } });

test("l'ancienne API fait foi tant qu'elle répond, la nouvelle est comparée", async () => {
  const r = await listeFlux(CLE, M, faux(rep(200, v2), pages));
  assert.equal(r.version, 2); assert.equal(r.liste.length, 1); assert.match(r.journal[0], /2 flux, 2 utilisables \(v2 : 1\)/);
});
test("ancienne API arrêtée (panne ou page d'erreur) : toutes les pages de la nouvelle, marchand retrouvé par son site", async () => {
  for (const mort of [null, rep(410, "Gone"), rep(200, "<html>")]) {
    const r = await listeFlux(CLE, M, faux(mort, pages));
    assert.equal(r.version, 3); assert.equal(r.liste.length, 2);
    assert.equal(marchandDuFlux(r.liste[1], M)?.id, "costway"); assert.match(r.liste[1].code, /^https:\/\/products/);
    assert.ok(!r.journal.join().includes(CLE) && !r.journal.join().includes("products.effinity.fr"));
  }
});
test("une page v3 manquante, ou les deux API muettes : pas de liste, un avertissement", async () => {
  const r = await listeFlux(CLE, M, faux(null, (p) => (p === 1 ? pages(1) : rep(500, "")))); assert.equal(r.liste, null); assert.match(r.journal.at(-1), /^::warning::/);
});
test("nouvelle API inutilisable pendant que l'ancienne répond : avertissement, rien n'est perdu", async () => {
  const r = await listeFlux(CLE, M, faux(rep(200, v2), () => rep(200, { data: [{ id: 1 }] }))); assert.equal(r.version, 2); assert.match(r.journal.at(-1), /^::warning::/);
});
