// Bilan du relevé par magasin : node scripts/bilan-releve.mjs [AAAA-MM-JJ] [--sauf ikea,mrbricolage]
//  - fiches relevées ce jour-là (aujourd'hui par défaut), contre la moyenne des 7 jours précédents ;
//  - offres posées sur les fiches des autres magasins (data/offers.json) : celles revues ce jour-là, parmi celles encore en ligne.
// Journée finie : « ::warning:: » (résumé du workflow) pour un magasin tombé de plus de la moitié. Journée en cours (sans date) : la matinée ne se
// compare pas à des journées entières (60 à 70 % des fiches le 22/12 à 03:00), l'alerte ne vaut que pour un magasin qui n'a rien du tout,
// et le bilan d'hier est redonné. Plus aucune fiche relevée : « ::error:: » et sortie 1.
// Le relevé du matin restait vert quand un magasin entier était sauté (rayons animaux et vendeurs comparés le 22/12/2026, sans alerte) :
// collect.mjs ne lit plus de page lui-même, son « 0 prix relevés » ne dit rien des autres étapes.
// --sauf : magasins relevés plus tard dans la journée (second passage), sans alerte pour la journée en cours.
// La veille (scripts/veille.mjs) refait ce bilan sur la journée d'hier, complète, et l'écrit dans son ticket.
import fs from "node:fs";
import path from "node:path";
const JOUR = 864e5, iso = (t) => new Date(t).toISOString().slice(0, 10);

// fiches : [{ merchant, history: [{ d, p, s, a? }] }] ; offres : data/offers.json « offers » ({ fiche: { magasin: { d } } }).
export function bilan(fiches, offres, jour) {
  const avant = new Set([1, 2, 3, 4, 5, 6, 7].map((i) => iso(Date.parse(jour) - i * JOUR))), debut = iso(Date.parse(jour) - 7 * JOUR), t = {}, o = {};
  for (const r of fiches) { const x = (t[r.merchant] ||= { n: 0, somme: 0 }); for (const h of r.history ?? []) if (!h.a) { if (h.d === jour) x.n++; else if (avant.has(h.d)) x.somme++; } }
  // Une offre plus vue depuis 8 jours n'est plus en ligne (src/lib/offers.ts) : elle ne compte pas.
  for (const l of Object.values(offres ?? {})) for (const [m, x] of Object.entries(l)) if (x.d >= debut) { const y = (o[m] ||= { n: 0, total: 0 }); y.total++; if (x.d >= jour) y.n++; }
  return {
    total: Object.values(t).reduce((n, x) => n + x.n, 0),
    // En dessous de 10 fiches par jour ou de 20 offres, pas d'alerte : trop peu pour parler de chute.
    magasins: Object.entries(t).map(([m, x]) => ({ m, n: x.n, moy: Math.round(x.somme / 7), bas: x.somme >= 70 && x.n < x.somme / 14 })).sort((a, b) => b.moy - a.moy),
    vendeurs: Object.entries(o).map(([m, x]) => ({ m, n: x.n, total: x.total, bas: x.total >= 20 && x.n < x.total / 2 })).sort((a, b) => b.total - a.total),
  };
}
export const alertes = (b, jour, sauf = new Set(), enCours = false) => [
  ...b.magasins.filter((x) => x.bas && !sauf.has(x.m) && !(enCours && x.n)).map((x) => `${x.m} : ${x.n} fiches relevées le ${jour}, contre ${x.moy} par jour les 7 jours d'avant`),
  ...b.vendeurs.filter((x) => x.bas && !sauf.has(x.m) && !(enCours && x.n)).map((x) => `${x.m} : ${x.n} offres revues le ${jour} sur ses ${x.total} offres en ligne (elles quittent le site après 8 jours)`),
];

function main() {
  const args = process.argv.slice(2), donne = args.find((a) => /^\d{4}-\d\d-\d\d$/.test(a)), jour = donne ?? iso(Date.now()), hier = iso(Date.parse(jour) - JOUR), i = args.indexOf("--sauf"), sauf = new Set(i < 0 ? [] : (args[i + 1] ?? "").split(","));
  const DATA = path.join(path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), "data"), DIR = path.join(DATA, "products");
  const fiches = fs.readdirSync(DIR).map((f) => JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")));
  const offres = JSON.parse(fs.readFileSync(path.join(DATA, "offers.json"), "utf8")).offers, b = bilan(fiches, offres, jour);
  const note = (x) => !x.bas || (!donne && x.n) ? "" : !donne && sauf.has(x.m) ? "  (relevé plus tard)" : "  ⚠ chute";
  console.log(`Bilan du relevé du ${jour}${donne ? "" : " (journée en cours)"} : ${b.total} fiches relevées`);
  for (const x of b.magasins) console.log(`  ${x.m.padEnd(14)} ${String(x.n).padStart(6)} fiches   (${x.moy} par jour les 7 jours d'avant)${note(x)}`);
  for (const x of b.vendeurs) console.log(`  ${x.m.padEnd(14)} ${String(x.n).padStart(6)} offres revues sur ${x.total}${note(x)}`);
  for (const a of donne ? alertes(b, jour) : [...alertes(b, jour, sauf, true), ...alertes(bilan(fiches, offres, hier), hier)]) console.log(`::warning::Relevé : ${a}`);
  if (!b.total) { console.log(`::error::Relevé : aucune fiche relevée le ${jour}`); process.exit(1); }
}
if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) main();
