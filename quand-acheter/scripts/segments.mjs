// Prix en stock par site, marchand et rayon, comparés au passage précédent (data/segments.json). Sortie 1 si un segment d'au moins 20 prix en perd plus de 20 %.
// Complète verifier-donnees.mjs, qui ne voit que la taille des fichiers : un flux coupé ou un rayon renommé chez un marchand ne change presque pas le total.
import fs from "node:fs";
import path from "node:path";
import { DATA } from "./garder.mjs";
import { alertes } from "./audit-catalogue.mjs";
import { MERCHANTS, SEULS_FR } from "../config/merchants.mjs";
import { SELLERS } from "../config/sellers.mjs";
import { MARCHANDS_NL, SEULS_NL } from "../config/langues.mjs";
const lire = (f) => JSON.parse(fs.readFileSync(f, "utf8")), F = path.join(DATA, "segments.json"), P = path.join(DATA, "products"), s = {}, age = (d) => (Date.now() - Date.parse(d)) / 864e5;
const FR = new Set([...MERCHANTS, ...SELLERS].filter((m) => m.livre?.includes("FR")).map((m) => m.id)), offres = lire(path.join(DATA, "offers.json")).offers;
const noter = (m, k) => { for (const [site, oui] of [["be", !SEULS_NL.has(m) && !SEULS_FR.has(m)], ["fr", FR.has(m) || SEULS_FR.has(m)], ["nl", MARCHANDS_NL.has(m)]]) if (oui) { const c = `${site}|${m}|${k}`; s[c] = (s[c] ?? 0) + 1; } };
for (const f of fs.readdirSync(P)) {
  const r = lire(path.join(P, f)); if (r.history?.at(-1)?.s && age(r.lastSeen) <= 10) noter(r.merchant, r.category);
  for (const [m, o] of Object.entries(offres[r.id] ?? {})) if (o.s === 1 && age(o.d) < 8) noter(m, r.category);
}
const avant = fs.existsSync(F) ? lire(F).s : {}, l = alertes(avant, s);
for (const a of l) console.log(`::error title=Chute dans un rayon::${a.segment} : ${a.avant} prix en stock au dernier passage, ${a.apres} aujourd'hui (-${a.perte} %)`);
fs.writeFileSync(F, JSON.stringify({ d: new Date().toISOString().slice(0, 10), s: Object.fromEntries(Object.entries(s).sort(([a], [b]) => a.localeCompare(b))) }).replace(/,"/g, ',\n"') + "\n");
console.log(`[segments] ${Object.keys(s).length} segments, ${l.length} en chute`);
if (l.length) process.exitCode = 1;
