// Range dans le bon rayon les fiches déjà créées (audit V3, 1/01/2027). Relançable : ne change rien quand tout est rangé.
// node scripts/ranger-fiches.mjs [--dry] [copie de la branche donnees-bol]
//  1. config/rangement.mjs, fiche par fiche ; null : accessoire retiré, son adresse mène à son ancien rayon (worker/retires.json) ;
//  2. avec le catalogue belge : la fiche d'un marchand suit la catégorie que ce marchand lui donne (ranger, tri-catalogue.mjs), sauf quand la catégorie
//     couvre deux rayons ou n'est pas vendue sur le site (rien n'est retiré sans une ligne dans rangement.mjs).
// L'adresse et l'historique d'une fiche déplacée ne changent pas. Les fiches bol suivent le rayon de leur catégorie bol : seules les lignes de rangement.mjs les déplacent.
import fs from "node:fs";
import path from "node:path";
import { codeProduit } from "./codes.mjs";
import { ranger, trier } from "./tri-catalogue.mjs";
import { RANGEMENT, REMPLACANTS } from "../config/rangement.mjs";
import { MIXTES_FLUX } from "../config/categories-flux.mjs";
import { ADRESSES_MIXTES, adresse } from "../config/listes.mjs";
import { MERCHANTS, SEULS_FR } from "../config/merchants.mjs";
import { MARCHANDS_NL, slugDe } from "../config/langues.mjs";
import { RAYONS } from "../config/adresses-nl.mjs";
const RACINE = process.env.QA_DONNEES ? path.dirname(process.env.QA_DONNEES) : path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), DATA = path.join(RACINE, "data"), DIR = path.join(DATA, "products");
const args = process.argv.slice(2), DRY = args.includes("--dry"), FLUX = args.find((a) => !a.startsWith("--"));
const lire = (f) => JSON.parse(fs.readFileSync(f, "utf8")), ecrire = (f, t) => { fs.writeFileSync(`${f}.tmp`, t); fs.renameSync(`${f}.tmp`, f); };
const F = Object.fromEntries(["offers", "anciens", "archives", "bol", "nl", "photos"].map((k) => [k, path.join(DATA, `${k}.json`)])), WF = path.join(RACINE, "worker", "retires.json");
const of = lire(F.offers), an = lire(F.anciens), ar = lire(F.archives), bol = lire(F.bol), nl = lire(F.nl), ph = lire(F.photos), W = lire(WF), T = W.fiches;
const P = new Map(); for (const f of fs.readdirSync(DIR)) { const r = lire(path.join(DIR, f)); P.set(r.id, r); }
const rayons = new Map(Object.entries(RANGEMENT)), cat = FLUX ? lire(path.join(FLUX, "catalogue.json")) : { c: {} };
for (const m of MERCHANTS) for (const ligne of (m.awin && !m.disabled && cat.c[m.awin]) || []) {
  const [, nom, , p, url, , catFlux] = ligne, t = trier(m, ligne, { fiches: P, pris: new Map(), rejet: new Set() });
  if (t.etat !== "fiche" || rayons.has(t.id) || MIXTES_FLUX[m.id]?.has(catFlux) || (m.id === "vandenborre" && ADRESSES_MIXTES.has(adresse(url)))) continue;
  const r = ranger(m, nom, url, catFlux, p); if (r.sur) rayons.set(t.id, r.k);
}
const rang = (c) => { let i = T.rayons.indexOf(c); if (i < 0) { i = T.rayons.push(c) - 1; T.rayonsNl[i] = RAYONS[c] ?? ""; } return i; };
const deplacees = [], retirees = [];
for (const [id, k] of rayons) {
  const r = P.get(id); if (!r || r.category === k) continue;
  if (k) { deplacees.push([r, r.category, k]); r.category = k; continue; }
  const neuf = MARCHANDS_NL.has(r.merchant) ? slugDe({ ...r, name: r.name.replace(/\s+/g, " ") }, nl) : null;
  const y = P.get(REMPLACANTS[id]), versNl = y && MARCHANDS_NL.has(y.merchant) ? slugDe({ ...y, name: y.name.replace(/\s+/g, " ") }, nl) : null;
  // Remplaçant à la même adresse : la page continue, rien à rediriger.
  if (!SEULS_FR.has(r.merchant) && y?.slug !== r.slug) { T.be[r.slug] = y?.slug ?? rang(r.category); for (const a of Object.keys(T.be)) if (T.be[a] === r.slug) T.be[a] = T.be[r.slug]; }
  if (neuf && versNl !== neuf) { T.nl[neuf] = versNl ?? rang(r.category); for (const a of Object.keys(T.nl)) if (T.nl[a] === neuf) T.nl[a] = T.nl[neuf]; }
  // Une ancienne adresse reprise par le remplaçant ne mène plus nulle part ailleurs : jamais de redirection vers elle-même.
  for (const t of [T.be, T.nl]) for (const a of Object.keys(t)) if (t[a] === a) delete t[a];
  for (const o of [an, ar.vu ?? {}]) for (const c of Object.keys(o)) if (c === id || c.startsWith(`${id}|`)) delete o[c];
  for (const o of [of.offers, bol, nl.p, ph, ...Object.values(of.map ?? {})]) delete o[id];
  P.delete(id); retirees.push(r);
}
// Code du carton, code collé ou impossible noté sur une fiche Coolblue (scripts/codes.mjs) : celui du produit, ou rien.
const codes = [...P.values()].filter((r) => r.merchant === "coolblue" && r.gtin && codeProduit(r.gtin) !== r.gtin); for (const r of codes) r.gtin = codeProduit(r.gtin);
if (!DRY) {
  for (const r of codes) fs.writeFileSync(path.join(DIR, `${r.id}.json`), JSON.stringify(r));
  for (const [r] of deplacees) fs.writeFileSync(path.join(DIR, `${r.id}.json`), JSON.stringify(r));
  for (const r of retirees) fs.rmSync(path.join(DIR, `${r.id}.json`), { force: true });
  if (retirees.length) {
    const trie = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));
    ecrire(F.offers, JSON.stringify(of)); ecrire(F.anciens, JSON.stringify(an)); ecrire(F.archives, JSON.stringify(ar)); ecrire(F.bol, JSON.stringify(bol));
    ecrire(F.nl, JSON.stringify({ ...nl, p: trie(nl.p) }, null, 0).replace(/(\],|\{)"(?=[a-z]+-)/g, '$1\n"') + "\n"); ecrire(F.photos, JSON.stringify(trie(ph)) + "\n");
    ecrire(WF, JSON.stringify(W).replace(/,"/g, ',\n"'));
  }
}
const sens = {}; for (const [, a, k] of deplacees) sens[`${a} -> ${k}`] = (sens[`${a} -> ${k}`] ?? 0) + 1;
console.log(`[rangement] ${DRY ? "à blanc" : "écrit"} : ${deplacees.length} déplacées, ${retirees.length} retirées, ${codes.length} codes-barres corrigés\n${Object.entries(sens).sort((a, b) => b[1] - a[1]).map(([k, n]) => `  ${n} ${k}`).join("\n")}`);
