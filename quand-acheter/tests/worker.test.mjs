// Routeur Cloudflare Workers (worker/index.js), avec de faux fichiers (env.ASSETS) : redirections des fiches retirées, cache des 301, exceptions.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as modules from "node:module";

// wrangler (esbuild) lit « import retires from "./retires.json" » tel quel ; Node exige « with { type: "json" } » : le fichier lui est servi en module.
// registerHooks : Node 22.15 ou plus récent ; sans lui, ces tests sont sautés (ils ne doivent pas bloquer une publication pour une raison d'outillage).
let worker = null;
if (modules.registerHooks) {
  modules.registerHooks({ load: (url, ctx, suite) => url.endsWith("/worker/retires.json") ? { format: "module", shortCircuit: true, source: `export default ${fs.readFileSync(new URL(url), "utf8")}` } : suite(url, ctx) });
  worker = (await import("../worker/index.js")).default;
}
const skip = !worker && "node:module sans registerHooks";
const retires = JSON.parse(fs.readFileSync(new URL("../worker/retires.json", import.meta.url), "utf8"));

const ctx = { waitUntil() {} }, absent = { fetch: async () => new Response("absent", { status: 404 }) };
const voir = (adresse, env = {}) => worker.fetch(new Request(adresse), { ASSETS: absent, ...env }, ctx);

test("fiche retirée : 301 vers le rayon, gardé une heure au plus", { skip }, async () => {
  const slug = retires.slugs[0], r = await voir(`https://quandacheter.com/produit/${slug}/`);
  assert.equal(r.status, 301);
  assert.equal(r.headers.get("Location"), "https://quandacheter.com/meilleur-moment-pour-acheter/jeux-video/");
  assert.equal(r.headers.get("Cache-Control"), "public, max-age=3600");
  const nl = await voir(`https://wanneerkopen.com/product/${slug}/`, { LANGUE: "nl" });
  assert.equal(nl.status, 301);
  assert.equal(nl.headers.get("Location"), "https://wanneerkopen.com/beste-moment-om-te-kopen/videogames/");
  assert.ok(nl.headers.get("Cache-Control"));
});

test("fiche réunie à une autre : 301 vers sa nouvelle adresse", { skip }, async () => {
  const [ancien, cible] = Object.entries(retires.fiches.be).find(([, c]) => typeof c === "string");
  const r = await voir(`https://quandacheter.com/produit/${ancien}/`);
  assert.equal(r.status, 301);
  assert.equal(r.headers.get("Location"), `https://quandacheter.com/produit/${cible}/`);
});

test("variante France : jumelle fermée renvoyée en 302 à la page belge", { skip }, async () => {
  const r = await voir("https://quandacheter.com/fr/quand-acheter/une-page-fermee/", { PAYS: "FR" });
  assert.equal(r.status, 302);
  assert.equal(r.headers.get("Location"), "https://quandacheter.com/quand-acheter/une-page-fermee/");
});

test("adresse inconnue : notre page 404, avec le code 404", { skip }, async () => {
  const ASSETS = { fetch: async (q) => new URL(q.url).pathname === "/404" ? new Response("<h1>Introuvable</h1>", { status: 200, headers: { "Content-Type": "text/html" } }) : new Response("absent", { status: 404 }) };
  const r = await voir("https://quandacheter.com/n-existe-pas/", { ASSETS });
  assert.equal(r.status, 404);
  assert.equal(await r.text(), "<h1>Introuvable</h1>");
});

test("une exception donne un 500 sans cache et une ligne dans le journal, pas une page d'erreur Cloudflare muette", { skip }, async () => {
  const erreur = console.error, vus = []; console.error = (x) => vus.push(String(x));
  let r; try { r = await voir("https://quandacheter.com/n-existe-pas/", { ASSETS: { fetch: async () => { throw new Error("fichiers en panne"); } } }); } finally { console.error = erreur; }
  assert.equal(r.status, 500);
  assert.equal(r.headers.get("Cache-Control"), "no-store");
  assert.equal(vus.length, 1);
  const j = JSON.parse(vus[0]); assert.equal(j.m, "worker"); assert.equal(j.chemin, "/n-existe-pas/"); assert.match(j.e, /fichiers en panne/);
});

test("une fonction connue est toujours servie (POST /api/clic sans base : 204)", { skip }, async () => {
  const erreur = console.error; console.error = () => {};
  let r; try { r = await worker.fetch(new Request("https://quandacheter.com/api/clic", { method: "POST", body: "{}" }), { ASSETS: absent }, ctx); } finally { console.error = erreur; }
  assert.equal(r.status, 204);
  const g = await voir("https://quandacheter.com/api/clic");
  assert.equal(g.status, 405);
});

test("image de partage d'une fiche : lue dans R2, sinon celle de l'accueil", { skip }, async () => {
  const lues = [], PARTAGE = { get: async (k) => { lues.push(k); if (k.includes("panne")) throw new Error("R2"); return k.includes("connue") ? { body: "png", httpEtag: '"e"' } : null; } };
  const ASSETS = { fetch: async (r) => new URL(r.url).pathname.endsWith("/accueil.png") ? new Response("accueil") : new Response("absent", { status: 404 }) };
  const r = await voir("https://quandacheter.com/partage/produit-connue.png?v=20261223", { PARTAGE, ASSETS });
  assert.equal(r.status, 200); assert.equal(await r.text(), "png"); assert.equal(r.headers.get("Content-Type"), "image/png"); assert.equal(r.headers.get("Cache-Control"), "public, max-age=86400");
  await voir("https://wanneerkopen.com/delen/produit-connue.png", { PARTAGE, ASSETS, LANGUE: "nl" });
  assert.deepEqual(lues, ["be/produit-connue.png", "nl/produit-connue.png"]);
  for (const n of ["absente", "panne"]) { const s = await voir(`https://quandacheter.com/partage/produit-${n}.png`, { PARTAGE, ASSETS }); assert.equal(await s.text(), "accueil"); assert.equal(s.headers.get("Cache-Control"), "public, max-age=600"); }
});
