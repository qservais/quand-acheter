// Phrase-réponse des pages « Quand acheter » (src/lib/reponse-prix.ts) : en stock, rupture, prix anormal, archive, famille sans prix.
// Pages de rayon (reponseRayon) : la réponse à « quand » d'abord, comme repère habituel, puis la mesure datée. Descriptions (tenir) : 155 signes, phrases entières.
import { test } from "node:test";
import assert from "node:assert/strict";
import { DESC_MAX, enPhrases, reponse, reponseRayon, tenir } from "../src/lib/reponse-prix.ts";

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

const tv = { un: "une TV", jour: "22 décembre 2026", enStock: 576, bas: 33, belgique: true,
  periodes: [{ mois: "janvier 2027", nom: "Soldes d’hiver" }, { mois: "mars 2027", nom: "Nouvelles gammes" }, { mois: "novembre 2027", nom: "Black Friday" }] };

test("rayon : répond d'abord à « quand », comme repère habituel, puis donne la mesure datée", () => {
  assert.equal(reponseRayon(tv),
    "Les périodes habituellement favorables pour acheter une TV sont janvier 2027 (soldes d’hiver), mars 2027 (nouvelles gammes) et novembre 2027 (Black Friday) : un repère habituel, pas encore mesuré par nos relevés. Au 22 décembre 2026, 33 des 576 fiches en stock chez les magasins suivis en Belgique sont à leur plus bas prix relevé après une baisse.");
  // Le calendrier n'est jamais présenté comme une mesure : aucun prix, aucun pourcentage dans la phrase des périodes.
  assert.doesNotMatch(reponseRayon(tv).split(". Au ")[0], /€|%/);
});

test("rayon : une seule période, une fiche au plus bas, aucune, hors Belgique", () => {
  assert.match(reponseRayon({ ...tv, periodes: [tv.periodes[2]], bas: 1 }), /^La période habituellement favorable pour acheter une TV est novembre 2027 \(Black Friday\) : un repère habituel, pas encore mesuré par nos relevés\. Au 22 décembre 2026, une des 576 fiches en stock chez les magasins suivis en Belgique est à son plus bas prix relevé après une baisse\.$/);
  assert.match(reponseRayon({ ...tv, bas: 0, belgique: false }), /\. Au 22 décembre 2026, nos relevés comptent 576 fiches en stock chez les magasins suivis\.$/);
  // Rayon sans mois saisi : la mesure seule, pas de phrase vide.
  assert.equal(reponseRayon({ ...tv, periodes: [], bas: 0 }), "Au 22 décembre 2026, nos relevés comptent 576 fiches en stock chez les magasins suivis en Belgique.");
});

test("description : 155 signes au plus, phrases entières, la première écriture qui tient", () => {
  const prix = "Prix du 21 déc. dès 219 €, 5 au plus bas après une baisse.", long = "Mois habituellement favorables pour acheter une TV Samsung : janvier, mars et novembre (repère habituel).", court = "Mois habituellement favorables : janvier, mars et novembre (repère habituel).";
  const d = tenir([prix, [long, court], "Courbe de prix de chaque modèle."]);
  assert.equal(d, `${prix} ${court}`); assert.ok(d.length <= DESC_MAX, `${d.length} signes`);
  // Tout tient : rien n'est retiré, l'écriture longue est gardée.
  assert.equal(tenir(["Prix du 21 déc. dès 219 €.", [long, court]]), `Prix du 21 déc. dès 219 €. ${long}`);
  // Une phrase trop longue est laissée de côté en entier, la suivante est gardée si elle tient ; les entrées vides ne laissent pas d'espace.
  assert.equal(tenir(["", "x".repeat(149) + ".", "y".repeat(160) + ".", "Fin."]), `${"x".repeat(149)}. Fin.`);
  assert.equal(tenir(["z".repeat(200)]), "");
});

test("description d'un facing : coupée entre deux phrases, jamais dans une date abrégée ni un prix", () => {
  const t = "Mois habituellement favorables pour acheter une TV : janvier, mars et novembre (repère habituel). 576 téléviseurs en stock (chaque taille compte), prix relevés chaque jour en Belgique. Premier prix en 48 à 55″ : 1 299,95 €.";
  assert.deepEqual(enPhrases(t).length, 3);
  assert.equal(tenir(enPhrases(t)), "Mois habituellement favorables pour acheter une TV : janvier, mars et novembre (repère habituel). Premier prix en 48 à 55″ : 1 299,95 €.");
  assert.deepEqual(enPhrases("Prix du 22 déc. dès 219 €. Courbe de prix."), ["Prix du 22 déc. dès 219 €.", "Courbe de prix."]);
  assert.deepEqual(enPhrases("Plus bas relevé le 7 déc. 2026. 12 modèles en stock."), ["Plus bas relevé le 7 déc. 2026.", "12 modèles en stock."]);
});

test("plus bas d'un autre modèle : repère sans pourcentage ni jugement", () => {
  const t = reponse({ ...base, offre, plancher: { prix: "538,00 €", jour: "21 juillet 2024", archive: true, ratio: 1.21, autre: "PlayStation 5" } });
  assert.match(t, /Le plus bas prix connu pour la famille est 538,00 € \(archive du 21 juillet 2024\), pour un autre modèle \(PlayStation 5\) : il ne se compare pas au prix du jour\.$/);
  assert.doesNotMatch(t, /%|au-dessus/);
});
