// Adresse bol d'une fiche sur wanneerkopen.com (urlDe, config/langues.mjs) : jamais la version française de bol.
import { test } from "node:test";
import assert from "node:assert/strict";
import { urlDe } from "../config/langues.mjs";

const fiche = { id: "bol-1", merchant: "bol", name: "Krups waterfilter", url: "https://www.bol.com/be/fr/p/krups-waterfilter-f4720057/9200000019062451/" };
test("sans entrée dans data/nl.json : la même page bol en néerlandais", () => {
  assert.equal(urlDe(fiche, { p: {} }), "https://www.bol.com/be/nl/p/krups-waterfilter-f4720057/9200000019062451/");
});
test("avec entrée dans data/nl.json : l'adresse néerlandaise connue", () => {
  assert.equal(urlDe(fiche, { p: { "bol-1": ["Krups waterfilter", "be/nl/p/krups-waterfilter/9200000019062451/"] } }), "https://www.bol.com/be/nl/p/krups-waterfilter/9200000019062451/");
});
