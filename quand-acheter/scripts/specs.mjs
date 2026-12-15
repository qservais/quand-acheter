// Caractéristiques des produits (fiche technique et description), gardées dans data/specs/NN.json, NN = deux derniers chiffres du code-barres
// (fichiers de taille raisonnable, lus par src/lib/specs.ts) :
// { ean: { t: date de lecture, d: description, g: [[groupe, [[nom, valeur]]]], m: marque } | { t, x: 1 } si bol ne connaît pas le produit }.
// Les champs a (description) et w (infos des flux marchands), écrits par scripts/bol-flux-appliquer.mjs, ne sont jamais effacés ici.
// Source : le catalogue bol (programme partenaire), par notre /api/bol?specs=… ; le code-barres relie la fiche technique à tous les magasins.
// Chaque produit n'est lu qu'une fois, relu après 120 jours (fiches complétées par les marques). Les produits jamais lus d'abord,
// ceux qui ont le plus de magasins en tête. Limité par passage (BOL_SPECS, 300 par défaut) : son API compte les appels.
import fs from "node:fs/promises";
import path from "node:path";
import { DATA, json, sleep } from "./garder.mjs";
const DOSSIER = path.join(DATA, "specs"), BASE = process.env.BOL_URL || "https://quandacheter.com/api/bol";
const BUDGET = Number(process.env.BOL_SPECS ?? 300), FIN = Date.now() + 12 * 60e3, JOUR = new Date().toISOString().slice(0, 10);
await fs.mkdir(DOSSIER, { recursive: true });
const paquets = Array.from({ length: 100 }, (_, i) => String(i).padStart(2, "0")), db = {}, eans = new Map(), sansMarque = new Set();
for (const n of paquets) Object.assign(db, await json(path.join(DOSSIER, `${n}.json`), {}));
for (const f of await fs.readdir(path.join(DATA, "products"))) {
  if (!f.endsWith(".json")) continue;
  const p = JSON.parse(await fs.readFile(path.join(DATA, "products", f), "utf8")), e = String(p.gtin ?? "").replace(/\D/g, "").padStart(13, "0");
  // Fiche plus affichée (aucun prix depuis 10 jours, src/lib/data.ts) : sa fiche technique attend qu'elle revienne.
  if (!p.lastSeen || (Date.now() - Date.parse(p.lastSeen)) / 864e5 > 10) continue;
  if (/^\d{13}$/.test(e) && !/^0{13}$/.test(e)) { eans.set(e, (eans.get(e) ?? 0) + 1 + (p.merchant === "bol" ? 1 : 0)); if (!p.brand) sansMarque.add(e); }
}
// Ce qui n'aide pas à choisir n'est pas gardé (≈ 5 Ko par produit sinon, 180 Mo pour tout le site) : emballage, données personnelles,
// marquage CE, codes, fabricant, livraison… La description est ramenée à 800 caractères, coupée à la fin d'une phrase.
const GROUPES_INUTILES = /^(emballage|verpakking|ean|livraison|levering|informations sur le fabricant|fabrikant(informatie)?|définir et appliquer les exigences possibles)/i;
const INUTILES = /emballage|verpakking|^ean$|^npp|numéro de pièce|marquage|markering|données|gegevens|réparation|reparatie|exceptions à la garantie|langue du guide|fournisseur|services payants|application requise|réalité virtuelle|^nom du fabricant|^modèle$|^marque$/i;
const COURT = (d) => { if (!d || d.length <= 800) return d; const t = d.slice(0, 800), i = Math.max(t.lastIndexOf(". "), t.lastIndexOf("\n")); return (i > 400 ? t.slice(0, i + 1) : `${t.slice(0, 797)}…`).trim(); };
const tri = (x) => ({ ...(x.d ? { d: COURT(x.d) } : {}), ...((g) => g.length ? { g } : {})((x.g ?? []).filter(([t]) => !GROUPES_INUTILES.test(t)).map(([t, l]) => [t, l.filter(([k]) => !INUTILES.test(k))]).filter(([, l]) => l.length)) });
// Marque publiée par bol (« Marque », « Merk », « Brand ») : gardée à part (m), elle complète les fiches sans marque (src/lib/data.ts).
const MARQUE = /^(marque|merk|brand)$/i;
const marque = (x) => { for (const [, l] of x.g ?? []) for (const [k, v] of l) if (MARQUE.test(String(k).trim()) && v && v.length <= 60) return v.trim(); return null; };
// Champs venus d'ailleurs que bol (a : description, w : infos des flux marchands, scripts/bol-flux-appliquer.mjs) : toujours gardés.
const autres = (x) => Object.fromEntries(Object.entries(x ?? {}).filter(([k]) => !["t", "d", "g", "x", "m"].includes(k)));
// Fiches déjà gardées : même tri (règles revues).
for (const [e, x] of Object.entries(db)) if (x.t && !x.x) db[e] = { t: x.t, ...tri(x), ...(x.m ? { m: x.m } : {}), ...autres(x) };
// Fiches lues avant le 16 décembre 2026 : la marque de bol était jetée. Relues une fois (après les jamais lues) si une fiche de ce code-barres n'a pas de marque.
const sansM = (e) => sansMarque.has(e) && !db[e]?.x && !db[e]?.m && db[e]?.t < "2026-12-16";
const vieux = (e) => !db[e]?.t || (Date.now() - Date.parse(db[e].t)) / 864e5 > 120 || sansM(e); // « a » seul : description Awin, fiche bol pas encore lue
const file = [...eans].filter(([e]) => vieux(e)).sort((a, b) => Number(!!db[a[0]]?.t) - Number(!!db[b[0]]?.t) || b[1] - a[1]).map(([e]) => e).slice(0, BUDGET);
// Un fichier par paquet, une ligne par produit (différences lisibles dans git).
const ecrire = () => Promise.all(paquets.map((n) => { const l = Object.entries(db).filter(([e]) => e.endsWith(n)).sort(([a], [b]) => a.localeCompare(b)); return l.length ? fs.writeFile(path.join(DOSSIER, `${n}.json`), `{\n${l.map(([e, x]) => `${JSON.stringify(e)}:${JSON.stringify(x)}`).join(",\n")}\n}\n`) : null; }));
let lus = 0, vides = 0;
for (let i = 0; i < file.length && Date.now() < FIN; i += 10) {
  const l = file.slice(i, i + 10);
  let r; try { r = await fetch(`${BASE}?specs=${l.join(",")}`, { signal: AbortSignal.timeout(60000) }); } catch (e) { console.log(`[specs] bol : ${e}`); break; }
  if (r.status !== 200) { console.log(`[specs] bol : ${r.status}${r.status === 503 ? ` (${(await r.json().catch(() => null))?.erreur ?? "?"})` : ""}, arrêt`); break; }
  const b = await r.json();
  for (const e of l) {
    if (!(e in b)) continue;
    const x = b[e];
    // Rien de bol (produit inconnu ou fiche vide) : noté pour ne pas redemander avant 120 jours.
    const a = autres(db[e]), m = x && marque(x); // description et infos des flux marchands gardées
    if (!x || (!x.d && !x.g?.length)) { db[e] = { t: JOUR, x: 1, ...a }; vides++; } else { db[e] = { t: JOUR, ...tri(x), ...(m ? { m } : {}), ...a }; lus++; }
  }
  await sleep(500);
}
await ecrire();
console.log(`[specs] ${lus} fiches techniques lues, ${vides} vides, ${[...eans.keys()].filter(vieux).length}/${eans.size} codes-barres restants`);
