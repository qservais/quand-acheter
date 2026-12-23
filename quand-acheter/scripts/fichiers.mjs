// Lecture et écriture des fichiers de data/ que les relevés relisent puis réécrivent en entier (offers.json, bol.json, nl.json, photos.json…).
import fs from "node:fs/promises";
// Fichier absent : valeur de secours. Fichier présent mais illisible (écriture coupée par un délai dépassé, conflit git) : on s'arrête.
// Lu comme vide, il était réécrit par-dessus : offres, courbes ou photos perdues, et le site se construisait quand même.
export async function lire(f, defaut) {
  let t; try { t = await fs.readFile(f, "utf8"); } catch (e) { if (e.code === "ENOENT") return defaut; throw e; }
  try { return JSON.parse(t); } catch (e) { throw new Error(`${f} est illisible (${e.message}) : arrêt, rien n'est réécrit. Reprendre la dernière version saine : git checkout HEAD -- ${f}`); }
}
// Écriture en deux temps : un passage coupé en pleine écriture laisse l'ancien fichier entier.
// Un .tmp resté là est effacé par scripts/verifier-donnees.mjs avant le commit.
export async function ecrire(f, texte) { await fs.writeFile(`${f}.tmp`, texte); await fs.rename(`${f}.tmp`, f); }
