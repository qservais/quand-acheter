// Assistant IA (functions/api/assistant-ia.js) : réponse simulée, aucun appel à l'API.
// Cas relevé par l'audit (décembre 2026) : « Une télé OLED de 55 pouces, moins de 1000 € ».
import { test } from "node:test";
import assert from "node:assert/strict";
import Anthropic from "@anthropic-ai/sdk";
import { onRequestPost, filtrer } from "../functions/api/assistant-ia.js";

const tv = (s, n, p, b = "", d = 0) => ({ s, n, p, b, d, i: "", m: "Coolblue", u: "https://example.invalid/", bas: false, g: null });
const items = [
  tv("lg-c5-55", "LG C5 OLED55C56LB, 55 pouces, 4K OLED Evo, 2025", 999),
  tv("philips-55", "Philips 55OLED761/12, 55 pouces, 4K OLED, 2026, Smart TV", 999),
  tv("lg-b6-48", "LG OLED 48\" B6 (2026)", 999, "LG"),
  tv("lg-c54-48", "LG 48\" OLED EVO C54 4K (2025)", 849, "LG", -213),
  tv("samsung-qled-55", "Samsung QE55Q60D QLED 55 pouces", 599, "Samsung"),
];
const fiche = { genre: "produit", rayon: "televiseurs", budget_max: 1000, marques: [], mots: ["oled", "55"], precision: null, reponse: null, guide: null, compris: "TV OLED 55 pouces sous 1000 €" };

test("une taille demandée est exigée en plus du mot", () => {
  const { items: r } = filtrer(items, fiche);
  assert.deepEqual(r.filter((x) => x.ok).map((x) => x.s), ["lg-c5-55", "philips-55"]);
  assert.equal(r.find((x) => x.s === "lg-b6-48").ok, false);
});

test("titres calculés sur les prix, « le seul » retiré (réponse simulée)", async (t) => {
  const reponses = [{ stop_reason: "end_turn", parsed_output: fiche }, { stop_reason: "end_turn", parsed_output: { choix: [
    { slug: "lg-c5-55", titre: "Le meilleur choix", pourquoi: "La seule OLED 55 pouces sous votre budget" },
    { slug: "philips-55", titre: "Une autre marque", pourquoi: "OLED 55 pouces de 2026, plus récente" },
    { slug: "lg-b6-48", titre: "Moins cher, presque aussi bien", pourquoi: "Plus petit écran de 48 pouces" },
  ] } }];
  const envoyes = [];
  t.mock.method(Object.getPrototypeOf(new Anthropic({ apiKey: "x" }).messages), "parse", async (req) => { envoyes.push(req); return reponses.shift(); });
  const kv = new Map(), fichiers = { "/api/assistant.json": [{ s: "televiseurs", n: "Téléviseurs", nb: 5, mois: [1] }], "/api/assistant-guides.json": { guides: [], faits: {} }, "/api/assistant-rayon/televiseurs.json": { s: "televiseurs", n: "Téléviseurs", items } };
  const env = { ANTHROPIC_API_KEY: "simule", DEMANDES: { get: async (k) => kv.get(k) ?? null, put: async (k, v) => kv.set(k, v) }, ASSETS: { fetch: async (u) => new Response(JSON.stringify(fichiers[new URL(u).pathname]), { status: fichiers[new URL(u).pathname] ? 200 : 404 }) } };
  const request = new Request("https://quandacheter.com/api/assistant-ia", { method: "POST", headers: { Origin: "https://quandacheter.com" }, body: JSON.stringify({ q: "Une télé OLED de 55 pouces, moins de 1000 €" }) });
  const r = await (await onRequestPost({ request, env })).json();
  assert.equal(r.etat, "ok");
  assert.deepEqual(r.choix.map((c) => [c.s, c.titre]), [["lg-c5-55", "Le meilleur choix"], ["philips-55", "Une autre marque"], ["lg-b6-48", "Proche de votre demande"]]);
  assert.equal(r.choix[0].pourquoi, "");
  assert.ok(r.choix.every((c) => !("ok" in c) && !("b" in c)));
  const cands = JSON.parse(envoyes[1].messages[0].content.split("(JSON) :\n")[1]);
  assert.equal(cands.find((c) => c.slug === "lg-b6-48").correspond, false);
  assert.match(envoyes[1].system, /le seul ou l'unique/);
});
