// Prix des produits des flux qui n'ont pas encore de fiche, notés la veille des soldes : data/avant-soldes.json, { d: jour, p: { id: prix } }.
// Pendant les soldes, scripts/bol-flux-appliquer.mjs crée d'abord les fiches de ceux qui ont baissé depuis, avec ce prix comme premier relevé.
// node scripts/prix-avant-soldes.mjs <catalogue.json de la branche donnees-bol>   (à lancer la veille du premier jour)
import fs from "node:fs/promises";
import path from "node:path";
import { DATA, DIR, code, json } from "./garder.mjs";
import { MERCHANTS, SEULS_FR } from "../config/merchants.mjs";
import { trier } from "./tri-catalogue.mjs";
const cat = await json(process.argv[2], null); if (!cat) { console.error("usage : node scripts/prix-avant-soldes.mjs <catalogue.json>"); process.exit(1); }
const fiches = new Map(); for (const f of await fs.readdir(DIR)) { const r = await json(path.join(DIR, f)); if (r) fiches.set(r.id, r); }
const pris = new Map([...fiches.values()].filter((r) => r.gtin && !SEULS_FR.has(r.merchant)).map((r) => [code(r.gtin), r.id])), rejet = new Set(await json(path.join(DATA, "rejected.json"), [])), p = {}, n = {};
for (const [mid, lignes] of Object.entries(cat.c)) {
  const m = MERCHANTS.find((x) => x.awin === mid && !x.disabled); if (!m) continue;
  for (const l of lignes) { const t = trier(m, l, { fiches, pris, rejet }); if (t.etat === "candidat") { p[t.id] = l[3]; n[m.id] = (n[m.id] ?? 0) + 1; } }
}
await fs.writeFile(path.join(DATA, "avant-soldes.json"), `{"d":"${cat.genere.slice(0, 10)}","p":{\n${Object.entries(p).sort(([a], [b]) => a.localeCompare(b)).map(([i, x]) => `${JSON.stringify(i)}:${x}`).join(",\n")}\n}}\n`);
console.log(`[avant les soldes] ${Object.keys(p).length} prix du ${cat.genere.slice(0, 10)} :`, n);
