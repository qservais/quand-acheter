import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import ts from "typescript";
const src = ts.transpileModule(fs.readFileSync(new URL("../src/lib/baisse-montrable.ts", import.meta.url), "utf8"), { compilerOptions: { module: "ESNext", target: "ES2022" } }).outputText;
const { baisseMontrable } = await import("data:text/javascript;base64," + Buffer.from(src).toString("base64"));
test("le prix baissé est le moins cher en stock : montré", () => assert.equal(baisseMontrable({ confirme: true, suivi: 245, meilleur: 245 }), true));
test("un autre magasin est moins cher (LEGO 6,00 € contre 4,99 €) : pas montré", () => assert.equal(baisseMontrable({ confirme: true, suivi: 6, meilleur: 4.99 }), false));
test("prix à confirmer : pas montré", () => assert.equal(baisseMontrable({ confirme: false, suivi: 245, meilleur: 245 }), false));
test("aucune offre en stock : pas montré", () => assert.equal(baisseMontrable({ confirme: true, suivi: 245, meilleur: null }), false));
test("écart d'un centime d'arrondi : montré", () => assert.equal(baisseMontrable({ confirme: true, suivi: 19.99, meilleur: 19.990001 }), true));
