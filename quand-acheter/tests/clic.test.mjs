// Compteur de clics (functions/api/clic.js) : aucun vrai clic perdu, plafond par site, erreurs journalisées.
// La base D1 est remplacée par SQLite en mémoire (node:sqlite) : les requêtes sont celles du Worker, exécutées pour de vrai.
import { test } from "node:test";
import assert from "node:assert/strict";
import { onRequestPost } from "../functions/api/clic.js";

let sqlite = null; try { sqlite = await import("node:sqlite"); } catch { /* Node sans node:sqlite : tests sautés */ }
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/158.0 Safari/537.36";
function base() {
  const db = new sqlite.DatabaseSync(":memory:"); db.exec("CREATE TABLE clics (jour TEXT, site TEXT, page TEXT, marchand TEXT, zone TEXT)");
  const d1 = { prepare: (sql) => { let a = []; const s = { bind: (...x) => (a = x, s), first: async (c) => { const r = db.prepare(sql).get(...a); return c ? r?.[c] : r; }, run: async () => db.prepare(sql).run(...a) }; return s; } };
  return { d1, n: (site) => db.prepare("SELECT COUNT(*) AS n FROM clics WHERE site = ?").get(site).n, db };
}
// Ce qu'envoie public/clics.js : navigator.sendBeacon("/api/clic", JSON) → POST, corps text/plain.
const clic = (env, entetes = {}, hote = "quandacheter.com") => onRequestPost({ env, request: new Request(`https://${hote}/api/clic`, { method: "POST",
  headers: { "User-Agent": UA, "Content-Type": "text/plain;charset=UTF-8", ...entetes }, body: JSON.stringify({ m: "Coolblue", z: "fiche", p: "/produit/x/" }) }) });
const muet = async (f) => { const g = { warn: console.warn, error: console.error }, vus = []; console.warn = console.error = (x) => vus.push(String(x)); try { await f(); } finally { Object.assign(console, g); } return vus; };

test("un vrai navigateur est compté, quels que soient les en-têtes d'origine qu'il envoie", { skip: !sqlite }, async () => {
  const b = base(), env = { CLICS: b.d1 };
  // Chrome, Firefox et Safari récents : Origin et Sec-Fetch-Site.
  assert.equal((await clic(env, { Origin: "https://quandacheter.com", "Sec-Fetch-Site": "same-origin" })).status, 204);
  // Safari avant 16.4 : Origin sans Sec-Fetch-Site.
  await clic(env, { Origin: "https://quandacheter.com" });
  // Firefox avant 70, proxy qui retire les en-têtes : ni l'un ni l'autre. Compté quand même : aucun vrai clic ne se perd.
  await clic(env);
  assert.equal(b.n("quandacheter.com"), 3);
});

test("une autre origine ou un robot n'est pas compté", { skip: !sqlite }, async () => {
  const b = base(), env = { CLICS: b.d1 };
  await clic(env, { Origin: "https://exemple.com" });
  await clic(env, { Origin: "null" });
  await clic(env, { Origin: "https://quandacheter.com", "Sec-Fetch-Site": "cross-site" });
  await clic(env, { "User-Agent": "Mozilla/5.0 (compatible; Googlebot/2.1)" });
  assert.equal(b.n("quandacheter.com"), 0);
});

test("le plafond du jour est par site : un site saturé n'aveugle pas l'autre, et le refus est journalisé", { skip: !sqlite }, async () => {
  const b = base(), env = { CLICS: b.d1 }, jour = new Date().toISOString().slice(0, 10), ins = b.db.prepare("INSERT INTO clics VALUES (?, 'quandacheter.com', '/', 'x', '')");
  b.db.exec("BEGIN"); for (let i = 0; i < 5000; i++) ins.run(jour); b.db.exec("COMMIT");
  const vus = await muet(async () => { await clic(env); await clic(env, {}, "wanneerkopen.com"); });
  assert.equal(b.n("quandacheter.com"), 5000);
  assert.equal(b.n("wanneerkopen.com"), 1);
  assert.equal(vus.length, 1); assert.match(vus[0], /plafond/);
});

test("une base en panne ou absente : réponse 204 inchangée pour le visiteur, erreur écrite dans le journal", async () => {
  const casse = { prepare: () => { throw new Error("D1_ERROR: no such table: clics"); } };
  let r; const vus = await muet(async () => { r = await clic({ CLICS: casse }); await clic({}); });
  assert.equal(r.status, 204);
  assert.equal(vus.length, 2); assert.match(vus[0], /no such table/); assert.match(vus[1], /non liée/);
});

test("clics_pays : pays, appareil et version, sans les hébergeurs ni les visiteurs qui refusent la mesure ; clics garde tout", { skip: !sqlite }, async () => {
  const b = base(), env = { CLICS: b.d1 };
  const envoyer = (corps, cf, hote = "quandacheter.com") => { const request = new Request(`https://${hote}/api/clic`, { method: "POST", headers: { "User-Agent": UA }, body: JSON.stringify({ m: "Bol", z: "liste", p: "/", ...corps }) }); Object.defineProperty(request, "cf", { value: cf }); return onRequestPost({ env, request }); };
  await envoyer({ a: "t" }, { country: "BE", asn: 5432 }); await envoyer({ a: "t" }, { country: "BE", asn: 5432 });
  await envoyer({ p: "/fr/produit/x/", a: "o" }, { country: "FR", asn: 3215 });
  await envoyer({ a: "zz" }, undefined, "wanneerkopen.com");
  await envoyer({ a: "o" }, { country: "US", asn: 16509 }); // Amazon AWS
  await envoyer({ a: "o", d: 1 }, { country: "BE", asn: 5432 });
  const l = b.db.prepare("SELECT version, pays, appareil, n FROM clics_pays ORDER BY version").all().map((x) => Object.values(x));
  assert.deepEqual(l, [["be", "BE", "t", 2], ["fr", "FR", "o", 1], ["nl", "XX", "", 1]]);
  assert.equal(b.n("quandacheter.com"), 5);
});
