// Vérifie le choix de la carte « Bon à savoir » (src/lib/partenaires.mjs) : node scripts/test-partenaires.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import { choisir, remplir } from "../src/lib/partenaires.mjs";
import { OFFRES } from "../config/partenaires.mjs";
const base = { marchand: "M", type: "energie", lien: "https://exemple.be/", du: "2026-01-01", au: "2027-12-31", priorite: 1, accroche: "a", sous: "s", etiquette: "e", image: "/i.svg", titre: "t", texte: "x", bouton: "b" };
const o = (id, plus) => ({ ...base, id, ...plus });
const jour = "2026-12-08";
const mega = o("mega", { contextes: { rayons: ["lave-linge"] } });
assert.equal(choisir({ page: "fiche", rayon: "lave-linge" }, [mega], jour, false)?.id, "mega");
assert.equal(choisir({ page: "fiche", rayon: "smartphones" }, [mega], jour, false), null);
// Les pages listées dans « pages » n'ont pas besoin de rayon.
assert.equal(choisir({ page: "combustible" }, [o("octa", { contextes: { pages: ["combustible"] } })], jour, false)?.id, "octa");
// Priorité la plus haute d'abord.
const p1 = o("p1", { contextes: { rayons: ["lave-linge"] } }), p2 = o("p2", { priorite: 2, contextes: { rayons: ["lave-linge"] } });
assert.equal(choisir({ page: "rayon", rayon: "lave-linge" }, [p1, p2], jour, false)?.id, "p2");
// Ex aequo : la même offre toute la journée, l'autre le lendemain.
const a = o("a", { contextes: { rayons: ["lave-linge"] } }), b = o("b", { contextes: { rayons: ["lave-linge"] } }), ctx = { page: "rayon", rayon: "lave-linge" };
assert.equal(choisir(ctx, [a, b], jour, false)?.id, choisir(ctx, [a, b], jour, false)?.id);
assert.notEqual(choisir(ctx, [a, b], "2026-12-08", false)?.id, choisir(ctx, [a, b], "2026-12-09", false)?.id);
// Hors dates : rien.
assert.equal(choisir(ctx, [o("f", { du: "2027-01-01", contextes: { rayons: ["lave-linge"] } })], jour, false), null);
assert.equal(choisir(ctx, [o("p", { au: "2026-12-07", contextes: { rayons: ["lave-linge"] } })], jour, false), null);
// Sans lien : rien en production, un aperçu en développement.
const vide = o("v", { lien: "", contextes: { rayons: ["lave-linge"] } });
assert.equal(choisir(ctx, [vide], jour, false), null);
assert.equal(choisir(ctx, [vide], jour, true)?.id, "v");
// Crédit ou placement sans mentions : jamais, même en aperçu.
const credit = o("c", { type: "credit", contextes: { guides: ["paiement-en-plusieurs-fois"] } }), g = { page: "guide", guide: "paiement-en-plusieurs-fois" };
assert.equal(choisir(g, [credit], jour, true), null);
assert.equal(choisir(g, [{ ...credit, mentions: [] }], jour, true), null);
assert.equal(choisir(g, [{ ...credit, mentions: ["Attention, emprunter de l'argent coûte aussi de l'argent."] }], jour, false)?.id, "c");
assert.equal(choisir(g, [o("pl", { type: "placement", contextes: { guides: ["paiement-en-plusieurs-fois"] } })], jour, true), null);
// Textes : une valeur manquante annule la carte.
assert.equal(remplir("~{kwh} kWh", {}), null);
assert.equal(remplir("~{kwh} kWh ≈ {euros}", { kwh: "180", euros: "64 €" }), "~180 kWh ≈ 64 €");
assert.equal(remplir("sans valeur", {}), "sans valeur");
// La configuration réelle : aucune offre active sans lien, aucun crédit publiable sans mentions.
for (const x of OFFRES) {
  assert.ok(x.id && x.marchand && x.accroche && x.sous && x.etiquette.startsWith("Partenaire") && x.titre && x.texte && x.bouton, `offre ${x.id} incomplète`);
  assert.ok(x.image.startsWith("/bannieres/") && fs.existsSync(`public${x.image}`), `${x.id} : image hébergée dans public/bannieres/`);
  if (x.type === "credit" || x.type === "placement") assert.ok(!x.mentions?.length || x.mentions.some((m) => /coûte aussi de l'argent|risque/.test(m)), `${x.id} : mention obligatoire absente`);
}
console.log("ok");
