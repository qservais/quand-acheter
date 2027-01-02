// Complète config/casse-noms.json : l'écriture habituelle des mots du catalogue (« IPHONE » s'écrit « iPhone »), pour les noms que des vendeurs crient en capitales.
// Depuis quand-acheter/ : node --import ./scripts/charge-ts.mjs scripts/casse-noms.mjs ; puis depuis .nl, pour les mots néerlandais.
// Seuls comptent les noms écrits normalement. Un sigle (OLED, ASUS, RAM) y est presque toujours en capitales : il n'entre pas dans la table et ne change donc jamais.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path"; import { fileURLToPath } from "node:url";
const SORTIE = path.join(path.dirname(fileURLToPath(import.meta.url)), "../config/casse-noms.json");
const { live } = await import(path.join(process.cwd(), "src/lib/data.ts")), { enCapitales } = await import(path.join(process.cwd(), "src/lib/casse.ts"));
const vus = new Map(), cries = new Set(), MOT = /(?<![\p{L}\d-])\p{L}{3,}(?![\p{L}\d-])/gu;
for (const p of live()) { const c = enCapitales(p.name); for (const w of p.name.match(MOT) ?? []) { const k = w.toUpperCase(); if (c) { cries.add(k); continue; }
  const m = vus.get(k) ?? vus.set(k, new Map()).get(k); m.set(w, (m.get(w) ?? 0) + 1); } }
// Les mots déjà connus restent : les noms lus ici sont déjà corrigés par la table, un mot retiré ne serait pas retrouvé (le 2/01/2027, « CELERON » était revenu).
const table = JSON.parse(readFileSync(SORTIE, "utf8"));
for (const [k, m] of vus) { const caps = m.get(k) ?? 0, [forme, n] = [...m].filter(([w]) => w !== k).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0] ?? ["", 0];
  if (!table[k] && n >= (cries.has(k) ? 5 : 20) && n >= 3 * caps) table[k] = forme; }
Object.assign(table, { "WI-FI": "Wi-Fi", "NANO-TEXTURÉ": "nano-texturé", SIDERAL: "Sidéral", LUMIERE: "Lumière" }); // mots composés ou sans accent
table.AIR = "Air"; // nom de gamme (iPad Air, MacBook Air) : en capitales, ce n'est jamais l'air d'un compresseur
writeFileSync(SORTIE, `${JSON.stringify(Object.fromEntries(Object.entries(table).sort(([a], [b]) => (a < b ? -1 : 1))), null, 0)}\n`);
console.log(`[casse] ${Object.keys(table).length} mots`);
