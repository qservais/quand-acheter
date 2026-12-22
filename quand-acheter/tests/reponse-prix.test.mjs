// Phrase-réponse des pages « Quand acheter » (src/lib/reponse-prix.ts) : en stock, rupture, prix anormal, archive, famille sans prix.
import { test } from "node:test";
import assert from "node:assert/strict";
import { reponse } from "../src/lib/reponse-prix.ts";

const base = { un: "une PS5", jour: "22 décembre 2026" }, offre = { prix: "599,99 €", magasin: "DreamLand", modele: "PlayStation 5 Slim" };
const releve = (ratio) => ({ prix: "549,00 €", jour: "29 novembre 2026", archive: false, ratio });

test("en stock : date, prix, magasin, plus bas relevé et écart", () => {
  assert.equal(reponse({ ...base, offre, plancher: releve(599.99 / 549) }),
    "Au 22 décembre 2026, le prix neuf le plus bas en stock en Belgique pour une PS5 est 599,99 € chez DreamLand (PlayStation 5 Slim). Le plus bas prix relevé pour la famille est 549,00 € le 29 novembre 2026 : le prix du jour est 9 % au-dessus.");
});

test("au niveau du plus bas : pas de « 0 % au-dessus »", () => {
  assert.match(reponse({ ...base, offre, plancher: releve(1.002) }), /: le prix du jour est à ce niveau\.$/);
});

test("un plus bas au-dessus du prix du jour ne se dit pas", () => {
  assert.doesNotMatch(reponse({ ...base, offre, plancher: releve(0.9) }), /plus bas prix/);
  assert.match(reponse({ ...base, offre, enStock: 8 }), /\(PlayStation 5 Slim\)\. Nombre de fiches produit en stock dans la famille : 8\.$/);
  assert.doesNotMatch(reponse({ ...base, offre, enStock: 8, plancher: releve(1.09) }), /Nombre de fiches/);
});

test("prix anormal : plus de 1,5 fois le plus bas, dit comme tel", () => {
  assert.match(reponse({ ...base, offre, plancher: releve(1.72) }), /72 % au-dessus, un prix anormalement haut par rapport au plus bas relevé\.$/);
  assert.doesNotMatch(reponse({ ...base, offre, plancher: releve(1.5) }), /anormalement/);
});

test("archive : « plus bas connu (archive du …) », jamais « relevé »", () => {
  const t = reponse({ ...base, offre, plancher: { prix: "349,00 €", jour: "21 novembre 2025", archive: true, ratio: 1.72 } });
  assert.match(t, /Le plus bas prix connu pour la famille est 349,00 € \(archive du 21 novembre 2025\) : le prix du jour est 72 % au-dessus\.$/);
  // Une archive ancienne ne suffit pas à dire « anormalement haut » : seul l'écart est donné.
  assert.doesNotMatch(t, /anormalement|relevé pour la famille/);
  assert.doesNotMatch(t, /plus bas (prix )?relevé/);
});

test("annonce isolée moins chère : dite, sans devenir le prix de tête", () => {
  assert.match(reponse({ ...base, offre, isolee: { prix: "529,00 €", magasin: "Bol" } }), /est 599,99 € chez DreamLand \(PlayStation 5 Slim\)\. Une annonce isolée, écartée, démarre à 529,00 € chez Bol\.$/);
});

test("rupture : aucune offre fiable, dernier prix relevé daté, plus bas sans écart", () => {
  assert.equal(reponse({ ...base, dernier: { prix: "849,00 €", magasin: "Coolblue", modele: "PlayStation 5 Digital", jour: "19 décembre 2026" }, plancher: releve(undefined) }),
    "Au 22 décembre 2026, QuandAcheter ne relève, en neuf, aucune offre fiable en stock chez les magasins suivis pour une PS5. Dernier prix relevé : 849,00 € chez Coolblue (PlayStation 5 Digital), le 19 décembre 2026. Le plus bas prix relevé pour la famille est 549,00 € le 29 novembre 2026.");
});

test("famille sans prix : pas de phrase", () => {
  assert.equal(reponse(base), "");
});

test("40 à 80 mots avec la source, cas usuel et cas le plus long", () => {
  const t = `${reponse({ ...base, un: "une Nintendo Switch 2", offre: { ...offre, modele: "Nintendo Switch 2, Pack Pokémon Legends" }, isolee: { prix: "1 529,00 €", magasin: "Vanden Borre" }, plancher: { prix: "1 349,00 €", jour: "21 novembre 2025", archive: true, ratio: 1.72 } })} Source : relevés quotidiens de QuandAcheter (notre méthode).`;
  // Mots : lettres ou chiffres ; « € », « % » et « : » seuls n'en sont pas.
  const mots = (x) => x.match(/[\p{L}\p{N}][\p{L}\p{N},’'-]*/gu).length, n = mots(t); assert.ok(n >= 40 && n <= 80, `${n} mots`);
  for (const x of [{ ...base, offre, enStock: 1 }, { ...base, dernier: { prix: "849,00 €", magasin: "Bol", modele: "PS5 Slim", jour: "19 décembre 2026" } }]) { const m = mots(`${reponse(x)} Source : relevés quotidiens de QuandAcheter (notre méthode).`); assert.ok(m >= 40, `${m} mots`); }
  const usuel = mots(`${reponse({ ...base, offre, plancher: releve(1.09) })} Source : relevés quotidiens de QuandAcheter (notre méthode).`); assert.ok(usuel >= 40 && usuel <= 80, `${usuel} mots`);
});
