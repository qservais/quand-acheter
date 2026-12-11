// node --test src/lib/deviner.test.mjs (Node 22.18+ importe deviner.ts sans étape de compilation ; .mjs pour rester hors de la vérification de types de Next).
import { test } from "node:test";
import assert from "node:assert/strict";
import { deviner, question } from "./deviner.ts";

// Extrait de /api/assistant.json (publication du 11 décembre 2026).
const L = [
  { s: "televiseurs", n: "Téléviseurs", nom: ["televiseurs"], mots: ["pouces", "samsung", "qled", "oled", "hisense", "smart", "mini", "philips", "sony", "led", "qned"], marques: ["hisense", "lg", "philips", "samsung", "sony", "tcl"] },
  { s: "smartphones", n: "Smartphones", nom: ["smartphones", "smartphone"], mots: ["apple", "iphone", "galaxy", "samsung", "pixel"], marques: ["apple", "google", "samsung", "xiaomi"] },
  { s: "ecouteurs-casques", n: "Écouteurs & casques", nom: ["ecouteurs", "casques", "casque"], mots: ["sans", "casque", "bose", "bluetooth", "reduction", "bruit", "airpods"], marques: ["apple", "bose", "jbl", "sony"] },
  { s: "telephones-fixes", n: "Téléphones fixes", nom: ["telephones", "fixes", "telephone", "fixe"], mots: ["telephone", "identification", "appelant"], marques: ["gigaset", "panasonic"] },
  { s: "aspirateurs-robots", n: "Aspirateurs robots", nom: ["aspirateurs", "robots", "aspirateur", "robot"], mots: ["roborock", "dreame", "chat"], marques: ["dreame", "roborock"] },
];
const premier = (q) => deviner(q, L)[0]?.r.s;

test("la suggestion du site « Une télé OLED de 55 pouces… » mène aux téléviseurs", () => {
  assert.equal(premier("Une télé OLED de 55 pouces, moins de 1000 €"), "televiseurs");
});
test("« tele », « tv », « téléviseur » désignent les téléviseurs", () => {
  for (const q of ["tele", "une tele pas chère", "TV 65 pouces", "téléviseur", "Télévision Samsung"]) assert.equal(premier(q), "televiseurs", q);
});
test("« télé » ne fait pas passer pour un téléphone fixe, et « téléphone » reste un téléphone", () => {
  assert.ok(!deviner("une télé", L).some((x) => x.r.s === "telephones-fixes"));
  assert.equal(premier("un téléphone fixe Gigaset"), "telephones-fixes");
});
test("les autres suggestions du site restent reconnues", () => {
  assert.equal(premier("Un casque à réduction de bruit"), "ecouteurs-casques");
  assert.equal(premier("Un aspirateur robot pour les poils de chat"), "aspirateurs-robots");
  assert.equal(premier("gsm Samsung"), "smartphones");
});
test("sans nom de rayon, rien n'est deviné (pas de rayon au hasard)", () => {
  assert.deepEqual(deviner("moins cher", L), []);
  assert.deepEqual(deviner("Quand commencent les soldes ?", L), []);
});
test("questions de dates : soldes et Black Friday", () => {
  const f = { jour: "2026-12-11", soldes: { nom: "Soldes d’hiver", du: "2027-01-02", au: "2027-01-31" }, black_friday: "2027-11-26" };
  const s = question("Quand commencent les soldes ?", f);
  assert.ok(s && /Soldes d’hiver : du 2 janvier 2027 au 31 janvier 2027\./.test(s.texte), s?.texte);
  assert.equal(s?.lien.href, "/soldes/");
  assert.match(question("C'est quand le black friday ?", f)?.texte ?? "", /26 novembre 2027/);
  assert.match(question("soldes", { ...f, jour: "2027-01-10" })?.texte ?? "", /en cours, jusqu’au 31 janvier 2027/);
  assert.equal(question("une télé", f), null);
  assert.equal(question("soldes", null), null);
});
