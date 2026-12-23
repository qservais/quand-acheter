// Photos en grand pour les fiches, gardées dans data/photos.json (lu par src/lib/photos.ts) :
// - bol : toutes les vues du produit, en grand, par notre /api/bol?media=… (le catalogue ne donne qu'une vignette 250 × 200) ;
// Chaque produit n'est vérifié qu'une fois. bol est limité par passage (BOL_PHOTOS, 300 par défaut) : son API compte les appels.
// Le serveur OVH en lit aussi 150 par heure (serveur/photos.sh).
import fs from "node:fs/promises";
import path from "node:path";
import { DATA, sleep } from "./garder.mjs";
import { ecrire as ecrireFichier, lire } from "./fichiers.mjs";
const FICHIER = path.join(DATA, "photos.json"), BASE = process.env.BOL_URL || "https://quandacheter.com/api/bol";
const BUDGET = Number(process.env.BOL_PHOTOS ?? 300), FIN = Date.now() + 10 * 60e3;
const db = await lire(FICHIER, {}), produits = [];
for (const f of await fs.readdir(path.join(DATA, "products"))) if (f.endsWith(".json")) produits.push(JSON.parse(await fs.readFile(path.join(DATA, "products", f), "utf8")));
const ecrire = () => ecrireFichier(FICHIER, JSON.stringify(Object.fromEntries(Object.entries(db).sort(([a], [b]) => a.localeCompare(b)))) + "\n");

// bol : par paquets de 10 codes-barres, une pause de 1,5 s entre deux paquets (appels comptés par bol).
const bol = produits.filter((p) => p.merchant === "bol" && /^\d{13}$/.test(p.gtin ?? "") && !(p.id in db)).slice(0, BUDGET);
let lus = 0;
for (let i = 0; i < bol.length && Date.now() < FIN; i += 10) {
  const l = bol.slice(i, i + 10);
  let r; try { r = await fetch(`${BASE}?media=${l.map((p) => p.gtin).join(",")}`, { signal: AbortSignal.timeout(60000) }); } catch (e) { console.log(`[photos] bol : ${e}`); break; }
  // 503 : sa raison (limite d'appels, bol429, auth, indisponible), puis arrêt.
  if (r.status !== 200) { console.log(`[photos] bol : ${r.status}${r.status === 503 ? ` (${(await r.json().catch(() => null))?.erreur ?? "?"})` : ""}, arrêt`); break; }
  const b = await r.json();
  for (const p of l) if (Array.isArray(b[p.gtin])) { db[p.id] = b[p.gtin].filter((u) => /^https:\/\/media\.s-bol\.com\//.test(u)); lus++; }
  await sleep(1500);
}
console.log(`[photos] bol : ${lus} fiches lues, ${produits.filter((p) => p.merchant === "bol" && !(p.id in db)).length} restantes`);
await ecrire();
