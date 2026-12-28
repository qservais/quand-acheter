// Pages exactes chez Amazon.fr (scripts/amazon.mjs) : node --test tests/amazon.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { aChercher, asinDe } from "../scripts/amazon.mjs";
import { lienFr, MARCHANDS_FR } from "../config/marchands-fr.mjs";
import { estSuivi } from "../config/merchants.mjs";

const item = (asin, ids) => ({ asin, itemInfo: { externalIds: ids } }), rep = (...items) => ({ searchResult: { items } });
test("page retenue seulement si elle porte le code-barres de la fiche", () => {
  const autre = item("B000000001", { eans: { displayValues: ["4006381333931"] } });
  assert.equal(asinDe(rep(autre, item("B000000002", { eans: { displayValues: ["5702017416809"] } })), "5702017416809"), "B000000002");
  assert.equal(asinDe(rep(item("B000000003", { upcs: { displayValues: ["717356278525"] } })), "0717356278525"), "B000000003");
  assert.equal(asinDe(rep(autre, item("B000000004", null)), "5702017416809"), null);
  assert.equal(asinDe({}, "5702017416809"), null);
});
test("à chercher : fiches vives, pas encore cherchées, les plus vendues d'abord", () => {
  const p = (id, gtin, x = {}) => ({ id, gtin, category: "lego", merchant: "bol", lastSeen: "2026-12-28", ...x });
  const fiches = [p("a", "1000000000001"), p("b", "1000000000002"), p("c", "1000000000003"), p("d", "1000000000004"), p("e", "1000000000005"),
    p("vieille", "1000000000006", { lastSeen: "2026-12-01" }), p("pc", "1000000000007", { category: "jeux-pc" }), p("sans", null), p("nl", "1000000000008", { merchant: "zooplusnl" })];
  const faits = { 1000000000003: ["B000000001", "2026-01-01"], 1000000000004: [null, "2026-12-20"], 1000000000005: [null, "2026-11-01"] };
  assert.deepEqual(aChercher(fiches, { b: { bol: { s: 1 }, lg: { s: 1 } }, a: { bol: { s: 0 } } }, faits, "2026-12-28"), ["1000000000002", "1000000000001", "1000000000005"]);
});
test("lien payé : page du produit quand elle est connue, recherche sinon", () => {
  const m = MARCHANDS_FR.find((x) => x.id === "amazonfr");
  assert.equal(lienFr(m, "LEGO 60337", "B09QFLJ1ZV").url, "https://www.amazon.fr/dp/B09QFLJ1ZV?tag=quandachete0c-21");
  assert.ok(estSuivi(lienFr(m, "LEGO 60337", "B09QFLJ1ZV").url));
  assert.equal(lienFr(m, "LEGO 60337", null).url, "https://www.amazon.fr/s?k=LEGO+60337&tag=quandachete0c-21");
});
