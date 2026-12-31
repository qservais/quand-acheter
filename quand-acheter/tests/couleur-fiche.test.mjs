// Couleur de la fiche technique : pas de capacité devant, mot traduit sur le site belge et français, intact sur le site néerlandais.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const src = fs.readFileSync(new URL("../src/lib/specs.ts", import.meta.url), "utf8");
const m = src.match(/export const couleur = \(v: string, fr = true\) => (\{.*\});/); assert.ok(m, "couleur introuvable dans lib/specs");
const { couleursFr } = await import("../config/noms-nl.mjs");
const couleur = new Function("couleursFr", `return (v, fr = true) => ${m[1]}`)(couleursFr);
test("capacité retirée et couleur traduite", () => { assert.equal(couleur("512 Go Wit"), "Blanc"); assert.equal(couleur("256 GB Zwart"), "Noir"); });
test("couleur simple inchangée", () => { assert.equal(couleur("Titane Blanc"), "Titane Blanc"); assert.equal(couleur("Bleu"), "Bleu"); });
test("site néerlandais : mot d'origine gardé", () => { assert.equal(couleur("512 Go Wit", false), "Wit"); });
test("un nombre seul n'est pas retiré", () => { assert.equal(couleur("512 Go"), "512 Go"); });
