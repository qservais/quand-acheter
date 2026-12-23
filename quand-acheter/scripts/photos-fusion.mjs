// Réunit à data/photos.json les photos en grand des fiches bol trouvées par le serveur OVH (serveur/photos.sh, branche donnees-photos).
// Une fiche déjà connue du site garde sa valeur ; seules des adresses media.s-bol.com sont reprises.
// node scripts/photos-fusion.mjs <dossier de la branche>
import path from "node:path";
import { ecrire, lire } from "./fichiers.mjs";
const F = path.join(path.dirname(new URL(import.meta.url).pathname), "..", "data", "photos.json");
// Le fichier du site doit se lire (sinon arrêt : il serait réécrit avec les seules photos du serveur) ; celui du serveur peut manquer ou être abîmé.
const site = await lire(F, {}), serveur = await lire(path.join(process.argv[2] ?? ".", "photos.json"), {}).catch(() => ({}));
let n = 0;
for (const [k, v] of Object.entries(serveur)) if (k.startsWith("bol-") && !(k in site) && Array.isArray(v) && v.every((u) => /^https:\/\/media\.s-bol\.com\/[^\s"]+$/.test(u))) { site[k] = v; n++; }
if (n) await ecrire(F, JSON.stringify(Object.fromEntries(Object.entries(site).sort(([a], [b]) => a.localeCompare(b)))) + "\n");
console.log(`[photos] ${n} fiches bol reprises du serveur, ${Object.keys(site).filter((k) => k.startsWith("bol-")).length} au total`);
