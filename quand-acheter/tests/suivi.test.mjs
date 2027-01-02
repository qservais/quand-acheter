// Suivi du clic à la commission : Effinity, clics bol, comparaison site / réseau. Aucun appel réseau.
import { test } from "node:test";
import assert from "node:assert/strict";
import { releveEffinity } from "../functions/pilote/effinity.js";
import { clicsBol } from "../functions/pilote/bol.js";
import { suivi } from "../pilote/suivi.mjs";
const v = (status, commissionAmount, effiId) => ({ merchantName: "Costway", status, commissionAmount, effiId });
test("Effinity : toutes les pages lues, statuts et provenance, clics à part", async () => {
  const vus = [], r = await releveEffinity("cle/secrete", "2026-12-22", "2027-01-01", async (u) => { const x = new URL(u); vus.push(x.pathname);
    if (x.pathname.endsWith("reporting")) return Response.json({ data: [{ click: 7 }, { click: "3" }] });
    return Response.json({ conversions: x.searchParams.get("page") === "1" ? [v("pending", 1.1, "f.liste.a"), v("validated", 2.2)] : [v("cancelled", 3, "fiche"), v("nouveau", 1)], pagination: { lastPage: 2 } }); });
  assert.equal(r.ventes, 4); assert.equal(r.clics, 10); assert.equal(r.enAttente.n, 2); assert.equal(r.acceptees.commission, 2.2); assert.equal(r.refusees.n, 1); assert.equal(r.commission, 7.3);
  assert.deepEqual(r.parOrigine, { parVersion: { fr: 1 }, parZone: { liste: 1 }, inconnue: 3 }); assert.equal(vus.length, 3);
});
test("Effinity : une erreur ne contient jamais la clé, une panne des clics garde les ventes", async () => {
  await assert.rejects(releveEffinity("secrete", "a", "b", async () => new Response("", { status: 403 })), (e) => /403/.test(e.message) && !/secrete/.test(e.message));
  await assert.rejects(releveEffinity("secrete", "a", "b", async () => { throw new Error("https://x/secrete"); }), (e) => !/secrete/.test(e.message));
  await assert.rejects(releveEffinity("secrete", "a", "b", async () => Response.json({ message: "x" })), /réponse inattendue \(message\)/);
  const r = await releveEffinity("k", "a", "b", async (u) => (/reporting/.test(u) ? new Response("", { status: 500 }) : Response.json([]))); assert.equal(r.clics, null); assert.match(r.erreurClics, /500/); assert.equal(r.ventes, 0);
});
test("clics bol réunis par jour et provenance", () => {
  assert.deepEqual(clicsBol([{ date: "2027-01-01", subId: "b.liste.a", clicks: 2 }, { date: "2027-01-01T00:00", subId: "b.liste.a", clicks: 1 }, { date: "2027-01-01", name: "fiche", clicks: 4 }, { date: "x", clicks: 9 }, { date: "2027-01-02", clicks: 0 }]),
    [["2027-01-01", "b.liste.a", 3], ["2027-01-01", "fiche", 4]]);
});
test("site contre réseau : perte signalée, réseau non lu jamais pris pour un zéro", () => {
  const l = suivi([{ marchand: "DreamLand", n: 40 }, { marchand: "Coolblue", n: 20 }, { marchand: "Amazon.fr", n: 30 }, { marchand: "Joybuy", n: 3 }],
    [["DreamLand", 12], ["Coolblue", 18], ["Amazon.fr", null], ["Joybuy", 0], ["LG", 0]].map(([magasin, clics]) => ({ magasin, reseau: "x", clics, ventes: 0 })));
  assert.deepEqual(Object.fromEntries(l.map((x) => [x.magasin, x.etat])), { DreamLand: "à vérifier", Coolblue: "ok", "Amazon.fr": "non lu", Joybuy: "peu de clics", LG: "peu de clics" });
});
