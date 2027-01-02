// Audit en lecture seule de tout le catalogue : des lignes des flux belges aux fiches des trois sites. N'écrit que dans le dossier de sortie.
//   git worktree add /tmp/db origin/donnees-bol            (les flux lus par le serveur)
//   node scripts/france.mjs && node scripts/nl.mjs         (pour auditer aussi .france et .nl)
//   node scripts/audit-catalogue.mjs /tmp/db <dossier de sortie> [--avant <resume.json d'un audit précédent>]
// Sorties : catalogue-funnel.csv (chaque ligne de flux dans un état et un seul, par marchand et rayon), catalogue-fiches.csv (chaque fiche de chaque site
// dans un état et un seul), catalogue-anomalies.csv (une ligne par anomalie), catalogue-manquants.csv (produits vendus sans fiche, prix décroissant), resume.json.
// --avant : sortie 1 si un segment site / marchand / rayon a perdu plus de 20 % de ses fiches achetables (complète verifier-donnees.mjs, qui ne voit que le total).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { BORNES, code, prixFiche, vraisemblable } from "./garder.mjs";
import { cleEan, codeProduit } from "./codes.mjs";
import { ETATS, VOULUS, contredit, ranger, trier } from "./tri-catalogue.mjs";
import { autreProduit } from "./autre-produit.mjs";
import { CODES_BOL_FAUX, RANGEMENT } from "../config/rangement.mjs";
import { MERCHANTS, SEULS_FR } from "../config/merchants.mjs";
import { SEULS_NL } from "../config/langues.mjs";
/** Lignes du catalogue rangées par marchand, rayon et état ; la somme des lignes est celle du flux. */
export function entonnoir(cat, ctx, voir = () => {}) {
  const n = new Map();
  for (const [mid, lignes] of Object.entries(cat.c)) {
    const m = MERCHANTS.find((x) => x.awin === mid && !x.disabled);
    for (const ligne of lignes) {
      const t = trier(m, ligne, ctx); voir(m, ligne, t);
      const rayon = t.rayon ?? ctx.fiches.get(t.etat === "fiche" ? t.id : t.detail)?.category ?? "", k = [m?.id ?? `awin-${mid}`, rayon, t.etat].join("|");
      n.set(k, (n.get(k) ?? 0) + 1);
    }
  }
  return [...n].map(([k, lignes]) => { const [marchand, rayon, etat] = k.split("|"); return { marchand, rayon, etat, lignes }; });
}
export const alertes = (avant, apres, seuil = 0.8, petit = 20) => Object.entries(avant).filter(([s, a]) => a >= petit && (apres[s] ?? 0) < a * seuil).map(([segment, a]) => ({ segment, avant: a, apres: apres[segment] ?? 0, perte: Math.round(100 * (1 - (apres[segment] ?? 0) / a)) })).sort((x, y) => y.avant - y.apres - (x.avant - x.apres));
const csv = (cols, l) => [cols.join(","), ...l.map((x) => cols.map((c) => { const v = String(x[c] ?? ""); return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; }).join(","))].join("\n") + "\n";
// Adresse du produit chez le marchand, jamais le lien de suivi.
const propre = (u) => String(u ?? "").split("?")[0];

function main() {
  const args = process.argv.slice(2), iA = args.indexOf("--avant"), AVANT = iA >= 0 ? args.splice(iA, 2)[1] : null, [DB, SORTIE] = args;
  if (!DB || !SORTIE) { console.error("usage : node scripts/audit-catalogue.mjs <copie de donnees-bol> <dossier de sortie> [--avant resume.json]"); process.exit(1); }
  const ICI = path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), lire = (f) => JSON.parse(fs.readFileSync(f, "utf8")), D = (f) => path.join(ICI, "data", f);
  const fiches = new Map(); for (const f of fs.readdirSync(D("products"))) { const r = lire(D(`products/${f}`)); fiches.set(r.id, r); }
  const belge = (r) => !SEULS_NL.has(r.merchant) && !SEULS_FR.has(r.merchant), offres = lire(D("offers.json")).offers, rejet = new Set(lire(D("rejected.json")));
  const pris = new Map([...fiches.values()].filter((r) => r.gtin && !SEULS_FR.has(r.merchant)).map((r) => [code(r.gtin), r.id]));
  const A = [], manquants = [], anomalie = (type, gravite, r, preuve, correction) => A.push({ type, gravite, id: r.id ?? "", ean: r.gtin ?? "", marchand: r.merchant ?? "", rayon: r.category ?? "", prix: prixFiche(r) ?? r.prix ?? "", nom: r.name ?? "", preuve, correction });
  // 1. Flux.
  const cat = lire(path.join(DB, "catalogue.json")), ligneDe = new Map();
  const E = entonnoir(cat, { fiches, pris, rejet }, (m, ligne, t) => {
    const [ean, nom, , p, url, , catFlux] = ligne;
    if (t.etat === "candidat") manquants.push({ marchand: m.id, rayon: t.rayon, ean, nom, prix: p, adresse: propre(url), etat: "attend sa fiche" });
    if (ean && !codeProduit(ean) && t.etat === "candidat") A.push({ type: "code-barres-faux", gravite: 2, id: t.id, ean, marchand: m.id, rayon: t.rayon, prix: p, nom, preuve: "clé de contrôle fausse dans le flux", correction: "à signaler au marchand" });
    const r = t.etat === "fiche" ? fiches.get(t.id) : /^(offre|autre-version)$/.test(t.etat) ? fiches.get(t.detail) : null; if (!r) return;
    if (t.etat === "fiche") ligneDe.set(t.id, ligne);
    const c = contredit(r.name, nom); if (c) anomalie("offre-autre-version", 1, r, `${m.id} « ${nom} » : ${c}`, t.etat === "fiche" ? "nom du marchand changé ou adresse reprise" : "offre non comparée (autre-version)");
    if (t.etat === "fiche" && !r.gtin && pris.has(code(t.ean))) anomalie("fiche-en-double", 1, r, `même code-barres ${t.ean} que ${pris.get(code(t.ean))}`, "vandenborre-doublons.mjs");
    if (t.etat === "fiche" && !(t.id in RANGEMENT)) { const g = ranger(m, nom, url, catFlux, p); if (g.etat) anomalie("fiche-accessoire", 2, r, `${m.id} la range dans « ${catFlux || propre(url).split("/fr/")[1]?.split("/")[0]} »`, "config/rangement.mjs"); else if (g.sur && g.k !== r.category) anomalie("mauvais-rayon", 2, r, `${m.id} : ${g.k}`, "ranger-fiches.mjs"); }
  });
  // 2. Fiches et offres, avant les règles d'affichage.
  const par = (f, l = fiches.values()) => [...Map.groupBy([...l].filter((r) => f(r)), f).values()].filter((l) => l.length > 1);
  for (const l of par((r) => belge(r) && code(r.gtin))) anomalie("code-barres-repete", 1, l[0], l.map((r) => r.id).join(" "), "vandenborre-doublons.mjs");
  for (const l of par((r) => r.slug)) anomalie("adresse-repetee", 1, l[0], l.map((r) => r.id).join(" "), "vandenborre-doublons.mjs");
  // Offre bol d'un autre produit : toutes les adresses connues du code-barres (fiche, offre, flux bol) sont comparées au nom de la fiche.
  const bolFlux = fs.existsSync(path.join(DB, "bol-flux.json")) ? new Map(Object.entries(lire(path.join(DB, "bol-flux.json")).p).map(([e, x]) => [code(e), x[2]])) : new Map();
  for (const r of fiches.values()) if (belge(r) && r.gtin && Date.now() - Date.parse(r.lastSeen ?? 0) < 10 * 864e5 && !CODES_BOL_FAUX.includes(r.gtin)) { const l = [r.merchant === "bol" ? r.url : offres[r.id]?.bol?.u, bolFlux.get(code(r.gtin))]; if (autreProduit(r, l)) anomalie("bol-autre-produit", 1, r, l.filter(Boolean).at(-1), "CODES_BOL_FAUX (config/rangement.mjs)"); }
  // Nom français et nom néerlandais d'une même fiche : taille d'écran et capacité d'accord (8 cas sur 33 942 le 1/01/2027).
  const noms = lire(D("nl.json")).p; for (const r of fiches.values()) if (noms[r.id]?.[0] && Date.now() - Date.parse(r.lastSeen ?? 0) < 10 * 864e5) { const c = contredit(r.name, noms[r.id][0]); if (c) anomalie("nom-fr-nl", 2, r, `« ${noms[r.id][0]} » : ${c}`, "l'adresse bol tranche ; NOMS (config/rangement.mjs) ou data/nl.json"); }
  for (const r of fiches.values()) if (r.gtin && !cleEan(r.gtin)) anomalie("code-barres-faux", 2, r, "clé de contrôle fausse", "retirer le code de la fiche");
  for (const [id, l] of Object.entries(offres)) {
    const r = fiches.get(id); if (!r) { A.push({ type: "offre-sans-fiche", gravite: 3, id, marchand: Object.keys(l).join(" "), preuve: "fiche absente", correction: "sans effet sur le site (jamais lue)" }); continue; }
    for (const [m, o] of Object.entries(l)) if (o.s === 1 && Date.now() - Date.parse(o.d) < 8 * 864e5 && !vraisemblable(o.p, prixFiche(r))) anomalie("offre-hors-bornes", 1, r, `${m} ${o.p} € contre ${prixFiche(r)} € (bornes ${BORNES.join(" à ")})`, "écartée au prochain relevé du flux");
  }
  // 3. Les trois sites, avec leurs propres règles.
  const S = [], achetables = {}, sites = {};
  for (const [site, dir] of [["be", "."], ["fr", ".france"], ["nl", ".nl"]]) {
    const cwd = path.join(ICI, dir); if (!fs.existsSync(path.join(cwd, "src", "lib", "data.ts"))) { console.log(`::warning::[audit] ${dir} absent : site ${site} non audité`); continue; }
    const f = path.join(os.tmpdir(), `audit-${site}-${process.pid}.json`), x = spawnSync(process.execPath, ["--max-old-space-size=6144", "--no-warnings", "--import", path.join(ICI, "scripts", "charge-ts.mjs"), path.join(ICI, "scripts", "audit-site.mjs"), f], { cwd, encoding: "utf8", maxBuffer: 1 << 26 });
    if (x.status !== 0) { console.error(x.stderr); process.exit(1); }
    const l = lire(f); fs.rmSync(f); const n = new Map(), t = sites[site] = { fiches: l.length, etats: {}, ouvertes: 0, cartes: 0 };
    for (const r of l) {
      const k = [r.m, r.k, r.etat].join("|"), v = n.get(k) ?? { fiches: 0, ouvertes: 0 }; v.fiches++; if (r.ouverte) { v.ouvertes++; t.ouvertes++; } n.set(k, v); t.etats[r.etat] = (t.etats[r.etat] ?? 0) + 1; if (r.carte) t.cartes++;
      if (!["perimee", "sans-stock", "sans-lien"].includes(r.etat)) { const s = `${site}|${r.m}|${r.k}`; achetables[s] = (achetables[s] ?? 0) + 1; }
      if (r.etat === "sans-lien") anomalie("stock-sans-lien", 1, fiches.get(r.id), `site ${site}`, "config/merchants.mjs");
    }
    for (const [k, v] of n) { const [marchand, rayon, etat] = k.split("|"); S.push({ site, marchand, rayon, etat, ...v }); }
    // Un modèle, des versions : neuf et reconditionné ensemble, ou deux versions identiques (hors couleur) à prix sans rapport.
    for (const g of Object.values(Object.groupBy(l.filter((r) => r.g), (r) => r.g))) {
      if (new Set(g.map((r) => /reconditionn|refurbished|tweedehands/i.test(r.n))).size > 1) anomalie("neuf-et-reconditionne", 1, fiches.get(g[0].id), `${site} : ${g.map((r) => r.id).join(" ")}`, "axes.ts");
      for (const v of Object.values(Object.groupBy(g.filter((r) => r.magasins), (r) => r.sig.split("|").filter((_, i) => i !== 6).join("|")))) { const ps = v.map((r) => r.prix), a = Math.min(...ps), b = Math.max(...ps); if (b > a * BORNES[1]) anomalie("version-prix-sans-rapport", 2, fiches.get(v.find((r) => r.prix === b).id), `${site} : ${b} € et ${a} € (${v.find((r) => r.prix === a).id}) pour la même version`, "axes.ts, variantes.ts"); }
    }
  }
  fs.mkdirSync(SORTIE, { recursive: true }); const ecrire = (f, t) => fs.writeFileSync(path.join(SORTIE, f), t);
  E.sort((a, b) => a.marchand.localeCompare(b.marchand) || b.lignes - a.lignes); A.sort((a, b) => a.gravite - b.gravite || a.type.localeCompare(b.type) || (+b.prix || 0) - (+a.prix || 0)); manquants.sort((a, b) => b.prix - a.prix);
  ecrire("catalogue-funnel.csv", csv(["marchand", "rayon", "etat", "libelle", "voulu", "lignes"], E.map((x) => ({ ...x, libelle: ETATS[x.etat], voulu: VOULUS.has(x.etat) ? "oui" : "non" }))));
  ecrire("catalogue-fiches.csv", csv(["site", "marchand", "rayon", "etat", "fiches", "ouvertes"], S.sort((a, b) => a.site.localeCompare(b.site) || b.fiches - a.fiches)));
  ecrire("catalogue-anomalies.csv", csv(["type", "gravite", "id", "ean", "marchand", "rayon", "prix", "nom", "preuve", "correction"], A));
  ecrire("catalogue-manquants.csv", csv(["marchand", "rayon", "ean", "nom", "prix", "adresse", "etat"], manquants));
  const compte = (l, f, v = () => 1) => l.reduce((o, x) => ({ ...o, [f(x)]: (o[f(x)] ?? 0) + v(x) }), {}), flux = {}; for (const x of E) (flux[x.marchand] ??= {})[x.etat] = (flux[x.marchand][x.etat] ?? 0) + x.lignes;
  const R = { le: new Date().toISOString(), flux_lu: cat.genere, fiches: fiches.size, flux, sites, anomalies: compte(A, (x) => x.type), manquants: compte(manquants, (x) => x.marchand), achetables };
  ecrire("resume.json", JSON.stringify(R, null, 1));
  console.log(JSON.stringify({ ...R, achetables: undefined }, null, 1));
  if (AVANT) { const al = alertes(lire(AVANT).achetables, achetables); for (const a of al) console.log(`::error::[audit] ${a.segment} : ${a.avant} fiches achetables, puis ${a.apres} (-${a.perte} %)`); console.log(`[audit] ${al.length} segment(s) en chute`); if (al.length) process.exitCode = 1; }
}
if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) main();
