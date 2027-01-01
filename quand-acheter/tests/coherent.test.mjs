// Page fermée aux moteurs : pas de hreflang, mais le visiteur garde l'adresse de la page dans l'autre langue (src/lib/coherent.ts).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { execSync } from "node:child_process";
import { coherent } from "../src/lib/coherent.ts";
const L = { "fr-BE": "https://quandacheter.com/marque/x/", nl: "https://wanneerkopen.com/merk/x/", "x-default": "https://quandacheter.com/marque/x/" };
test("page fermée : hreflang retirés, adresses gardées pour le changement de langue", () => {
  const m = coherent({ title: "x", alternates: { canonical: "/marque/x/", languages: L, types: { a: "b" } }, robots: { index: false, follow: true } });
  assert.deepEqual(m.alternates, { canonical: "/marque/x/", types: { a: "b" } });
  assert.deepEqual(m.other, { "page-fr-BE": L["fr-BE"], "page-nl": L.nl }); });
test("page ouverte ou sans jumelle : rien ne change", () => {
  for (const m of [{ alternates: { languages: L }, robots: { index: true, follow: true } }, { alternates: { languages: L } }, { alternates: {}, robots: { index: false, follow: true } }]) assert.equal(coherent(m), m); });
test("les scripts du visiteur lisent ces adresses", () => {
// « "fr-BE" » écrit d'un bloc serait changé en « "nl-BE" » par scripts/nl.mjs : le nom est donc écrit en deux morceaux, comme celui du hreflang.
  assert.ok(fs.readFileSync("src/app/layout.tsx", "utf8").includes('meta[name="page-${LANGUE === "fr" ? "nl" : "fr"}${LANGUE === "fr" ? "" : "-BE"}"]'));
  assert.match(fs.readFileSync("public/france.js", "utf8"), /meta\[name="page-fr-FR"\]/); });
test("toute page partagée qui peut se fermer passe par coherent", () => {
  const f = execSync("grep -rlE 'robots: \\{ index' src/app", { encoding: "utf8" }).trim().split("\n").filter((p) => /as share/.test(fs.readFileSync(p, "utf8")));
  assert.ok(f.length > 10); for (const p of f) assert.match(fs.readFileSync(p, "utf8"), /return .*coherent\(|= coherent\(/, p); });
test("fiche belge : la jumelle néerlandaise fermée reste atteignable par le changement de langue, sans hreflang", () => {
  const l = fs.readFileSync("src/lib/langue.ts", "utf8"), f = fs.readFileSync("src/app/produit/[slug]/page.tsx", "utf8");
  assert.match(l, /!nl\(\) && !ouverteNl\(p\)\) return null/); // hreflang : jamais vers une fiche fermée
  assert.match(f, /nlFermee \? \{ "page-nl": nlFermee \}/);
  const m = coherent({ alternates: { canonical: "/produit/x/" }, robots: { index: false, follow: true }, other: { "page-nl": "https://wanneerkopen.com/product/x/" } });
  assert.equal(m.other["page-nl"], "https://wanneerkopen.com/product/x/"); assert.equal(m.alternates.languages, undefined); });
