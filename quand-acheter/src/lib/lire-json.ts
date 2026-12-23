// Lecture d'un fichier JSON de données à la construction. Fichier absent (ENOENT) : le repli, comme avant (copie de travail sans relevés, variante sans ce fichier).
// Fichier présent mais illisible ou abîmé (écriture coupée, JSON tronqué) : erreur, la construction s'arrête. Avant le 23/12/2026, il était remplacé par du vide
// et le site se construisait sans offres ni courbes, sans rien signaler.
// Sans import du reste de lib : utilisable par node --test (tests/lire-json.test.mjs).
import fs from "node:fs";
export function lireJson<T>(fichier: string, repli: T): T {
  let texte: string;
  try { texte = fs.readFileSync(fichier, "utf8"); } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return repli;
    throw new Error(`[données] ${fichier} est illisible (${(e as NodeJS.ErrnoException).code ?? (e as Error).message}) : construction arrêtée, le site ne doit pas sortir sans ces données.`);
  }
  try { return JSON.parse(texte) as T; } catch (e) {
    throw new Error(`[données] ${fichier} n'est pas un JSON valide (${(e as Error).message}) : fichier abîmé ou écriture coupée. Construction arrêtée ; restaurer le fichier (git checkout) avant de relancer.`);
  }
}
