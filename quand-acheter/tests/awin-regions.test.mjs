// functions/pilote/awin.js : plusieurs régions Awin réunies, sans double compte, région muette signalée. Réseau et cache remplacés.
import { test } from "node:test";
import assert from "node:assert/strict";
import { onRequestGet } from "../functions/pilote/awin.js";
const lire = async (parRegion) => {
  globalThis.caches = { default: { match: async () => null, put: async () => {} } };
  const vrai = globalThis.fetch; globalThis.fetch = async (u) => { const l = parRegion[new URL(u).searchParams.get("region")]; return l ? Response.json(l) : new Response("non", { status: 500 }); };
  try { return await (await onRequestGet({ request: new Request("https://x.test/pilote/awin?frais"), env: { AWIN_API_TOKEN: "essai" } })).json(); } finally { globalThis.fetch = vrai; }
};
const a = (id, clicks) => ({ advertiserId: id, advertiserName: `M${id}`, clicks, totalNo: 1 });
test("annonceurs des autres régions ajoutés, comptés une fois", async () => {
  const r = await lire({ BE: [a(1, 5)], NL: [a(1, 5), a(2, 3)], FR: [], GB: [] });
  assert.equal(r.clics, 8); assert.deepEqual(r.parAnnonceur.map((x) => x.nom), ["M1", "M2"]); assert.deepEqual(r.regionsMuettes, ["DE"]);
});
test("Belgique muette : erreur dite, pas un total partiel", async () => { assert.match((await lire({ NL: [a(2, 3)] })).erreur, /Awin 500/); });
