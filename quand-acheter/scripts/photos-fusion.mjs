// Réunit à data/photos.json les photos en grand des fiches bol trouvées par le serveur OVH (serveur/photos.sh, branche donnees-photos).
// Une fiche déjà connue du site garde sa valeur ; seules des adresses media.s-bol.com sont reprises.
// node scripts/photos-fusion.mjs <dossier de la branche>
import fs from "node:fs/promises";
import path from "node:path";
const F = path.join(path.dirname(new URL(import.meta.url).pathname), "..", "data", "photos.json");
const lire = async (f) => { try { return JSON.parse(await fs.readFile(f, "utf8")); } catch { return {}; } };
const site = await lire(F), serveur = await lire(path.join(process.argv[2] ?? ".", "photos.json"));
let n = 0;
for (const [k, v] of Object.entries(serveur)) if (k.startsWith("bol-") && !(k in site) && Array.isArray(v) && v.every((u) => /^https:\/\/media\.s-bol\.com\/[^\s"]+$/.test(u))) { site[k] = v; n++; }
if (n) await fs.writeFile(F, JSON.stringify(Object.fromEntries(Object.entries(site).sort(([a], [b]) => a.localeCompare(b)))) + "\n");
console.log(`[photos] ${n} fiches bol reprises du serveur, ${Object.keys(site).filter((k) => k.startsWith("bol-")).length} au total`);
