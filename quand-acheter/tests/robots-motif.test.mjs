// Un robots.txt illisible doit dire pourquoi : refus du magasin (403) ou serveur qui ne répond pas. Sans motif, une panne de trois jours est restée sans explication (Vanden Borre, 30/12/2026).
import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { motif, rules } from "../scripts/offers.mjs";
const serveur = (f) => new Promise((ok) => { const s = http.createServer(f).listen(0, "127.0.0.1", () => ok([s, `http://127.0.0.1:${s.address().port}`])); });

test("robots.txt refusé : le code de réponse est donné", async () => {
  const [s, o] = await serveur((q, r) => { r.statusCode = 403; r.end(); });
  assert.equal(await rules(o), null); assert.equal(motif(o), "réponse 403"); s.close();
});
test("serveur muet : l'erreur réseau est donnée", async () => {
  const [s, o] = await serveur(() => {}); await new Promise((ok) => s.close(ok));
  assert.equal(await rules(o), null); assert.equal(motif(o), "ECONNREFUSED");
});
test("page HTML à la place de robots.txt, puis robots.txt lisible : motif effacé", async () => {
  let html = true; const [s, o] = await serveur((q, r) => r.end(html ? "<html></html>" : "User-agent: *\nDisallow: /panier"));
  assert.equal(await rules(o), null); assert.equal(motif(o), "page HTML reçue");
  html = false; const ok = await rules(o); assert.equal(ok(o + "/panier"), false); assert.equal(ok(o + "/tv"), true); assert.equal(motif(o), ""); s.close();
});
