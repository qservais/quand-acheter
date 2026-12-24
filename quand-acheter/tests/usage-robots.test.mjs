// Filtre des robots sur /api/usage (functions/api/usage.js) : User-Agent de robot ou ASN d'un grand hébergeur.
import { test } from "node:test";
import assert from "node:assert/strict";
import { nuage, onRequestPost } from "../functions/api/usage.js";

const CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0 Safari/537.36";

test("nuage() : ASN des grands hébergeurs écartés, les autres gardés", () => {
  assert.ok(nuage({ asn: 16509 })); // Amazon
  assert.ok(nuage({ asn: 15169 })); // Google
  assert.ok(!nuage({ asn: 5432 })); // Proximus
  assert.ok(!nuage({ asn: 20940 })); // Akamai (iCloud Private Relay)
  assert.ok(!nuage({ asn: 13335 })); // Cloudflare
  assert.ok(!nuage(undefined));
  assert.ok(!nuage({}));
});

// Appel réel du point d'entrée : renvoie vrai si la fonction est allée jusqu'à chercher la base (donc a gardé l'appel).
async function touche(ua, cf) {
  let lu = false;
  const env = { get CLICS() { lu = true; return undefined; } };
  const request = new Request("https://quandacheter.be/api/usage", { method: "POST", headers: { "User-Agent": ua }, body: "{}" });
  if (cf) Object.defineProperty(request, "cf", { value: cf });
  const r = await onRequestPost({ request, env, waitUntil: null });
  assert.equal(r.status, 204);
  return lu;
}

test("onRequestPost : robots écartés avant la base, vrais visiteurs gardés", async () => {
  assert.ok(!(await touche("Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)", { asn: 5432 })));
  assert.ok(!(await touche(CHROME, { asn: 16509 })));
  assert.ok(await touche(CHROME, { asn: 5432 }));
  assert.ok(await touche(CHROME, undefined));
});
