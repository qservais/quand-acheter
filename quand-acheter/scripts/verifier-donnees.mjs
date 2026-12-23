// Contrôle des données avant leur enregistrement par un workflow (relevé, flux, fiches techniques) : node scripts/verifier-donnees.mjs
//  1. chaque fichier JSON de data/ se lit (data/*.json, data/specs/*.json, data/products/*.json) ;
//  2. aucun data/*.json ni data/specs/*.json n'a disparu ni perdu plus de 20 % de ses entrées par rapport à la version de HEAD,
//     et data/products n'a pas perdu plus de 20 % de ses fiches ;
//  3. un .tmp laissé par une écriture coupée (scripts/fichiers.mjs) est effacé, pour ne pas être enregistré.
// Un problème : lignes « ::error:: » et sortie 1, à placer avant « git add data » pour que rien d'abîmé n'arrive sur main.
// Ne corrige rien : la copie de travail du workflow est jetée, et le passage suivant repart de main.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
const RACINE = path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), SEUIL = 0.8, PETIT = 20;
// Entrées d'un fichier, comptées sur trois niveaux : une par offre (offers.json), par point de courbe (bol.json), par photo (photos.json)…
export const taille = (v, prof = 3) => v && typeof v === "object" && prof ? Object.values(v).reduce((n, x) => n + taille(x, prof - 1), 0) : 1;
// Perte anormale : plus de 20 % des entrées. Les petits fichiers (demandes traitées, état d'un relevé) se vident normalement.
export const perdu = (avant, apres) => avant >= PETIT && apres < avant * SEUIL;

function main() {
  const git = (...a) => execFileSync("git", a, { cwd: RACINE, encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] });
  const pb = [], lister = (d) => { try { return fs.readdirSync(path.join(RACINE, d)); } catch { return []; } };
  for (const d of ["data", "data/specs"]) for (const f of lister(d)) if (f.endsWith(".tmp")) { fs.rmSync(path.join(RACINE, d, f)); console.log(`[données] ${d}/${f} effacé (écriture coupée)`); }
  const lus = new Map(), lire = (f) => { try { return JSON.parse(fs.readFileSync(path.join(RACINE, f), "utf8")); } catch (e) { pb.push(`${f} est illisible (${e.message})`); } };
  for (const d of ["data", "data/specs"]) for (const f of lister(d)) if (f.endsWith(".json")) lus.set(`${d}/${f}`, lire(`${d}/${f}`));
  const fiches = lister("data/products").filter((f) => f.endsWith(".json")); for (const f of fiches) lire(`data/products/${f}`);
  // Version de HEAD : absente (premier passage, hors dépôt git), il n'y a rien à comparer.
  let avant = []; try { avant = git("ls-tree", "-r", "--name-only", "HEAD", "data").split("\n").filter(Boolean); } catch { console.log("[données] pas de version de HEAD : fichiers lus seulement"); }
  for (const f of avant.filter((f) => !f.startsWith("data/products/") && f.endsWith(".json"))) {
    if (!lus.has(f)) { pb.push(`${f} a disparu`); continue; }
    if (lus.get(f) === undefined) continue; // illisible : déjà signalé
    let a; try { a = taille(JSON.parse(git("show", `HEAD:./${f}`))); } catch { continue; } // déjà illisible dans HEAD : pas de point de comparaison
    const b = taille(lus.get(f)); if (perdu(a, b)) pb.push(`${f} : ${b} entrées contre ${a} dans la version enregistrée (plus de 20 % perdues)`);
  }
  const a = avant.filter((f) => f.startsWith("data/products/")).length; if (perdu(a, fiches.length)) pb.push(`data/products : ${fiches.length} fiches contre ${a} dans la version enregistrée (plus de 20 % perdues)`);
  for (const p of pb) console.log(`::error::Données : ${p}`);
  console.log(pb.length ? `[données] ${pb.length} problème(s) : rien ne doit être enregistré. Version saine d'un fichier : git checkout HEAD -- <fichier>` : `[données] ${lus.size} fichiers et ${fiches.length} fiches lus, aucune perte`);
  if (pb.length) process.exit(1);
}
if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) main();
