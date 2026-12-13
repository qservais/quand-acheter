// Shorts YouTube du jour : lit /api/shorts.json du site, choisit la série (lundi, mercredi, vendredi « N'achète pas
// maintenant » ; mardi, jeudi « Devine le prix » ; « Black Friday » à la main ; « Cadeaux » aux dates de shorts/cadeaux.mjs), écrit sa composition HyperFrames
// (scripts/shorts/<série>.mjs) puis la rend en vidéo verticale 1080×1920 de 14 à 16 s.
// Sortie dans REELS_OUT (défaut .reels/) : reel.mp4, titre.txt, legende.txt, choix.json ([{slug, url}], slug = clé de
// déjà-vu : qa:<slug>, devine:<slug>, bf:<année>-<n>, cadeaux:<date>), projet/ (la composition). Sans données utilisables : l'autre série
// quotidienne, sinon sortie 0 sans reel.mp4.
// Usage : node scripts/reels.mjs   (SITE, SHORTS_JSON = fichier local, SERIE, DATE, REELS_OUT, DEJA, POLICE_TTF, RENDU=0)
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, existsSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";
import { serieDuJour } from "./shorts/choix.mjs";

const SITE = process.env.SITE ?? "https://quandacheter.com", OUT = process.env.REELS_OUT ?? ".reels", HF = "hyperframes@0.10.29";
mkdirSync(OUT, { recursive: true });
for (const f of ["reel.mp4", "titre.txt", "legende.txt", "choix.json", "serie.txt"]) rmSync(join(OUT, f), { force: true });
const date = process.env.DATE ? new Date(process.env.DATE) : new Date();
const forcee = process.env.SERIE || undefined;
const serie = serieDuJour(date, forcee);
if (!serie) { console.log("[shorts] week-end : pas de Short aujourd'hui"); process.exit(0); }

const deja = (() => { try { return JSON.parse(readFileSync(process.env.DEJA ?? join(OUT, "deja.json"), "utf8")); } catch { return {}; } })();
const d = process.env.SHORTS_JSON ? JSON.parse(readFileSync(process.env.SHORTS_JSON, "utf8"))
  : await (await fetch(`${SITE}/api/shorts.json`, { signal: AbortSignal.timeout(30000) })).json();

// La série du jour, puis l'autre série quotidienne si les données manquent (jamais de repli vers le Black Friday).
const ordre = [serie, ...({ nachete: ["devine"], devine: ["nachete"] }[serie] ?? [])];
const P = join(OUT, "projet");
let r = null, faite = null;
for (const s of ordre) {
  rmSync(P, { recursive: true, force: true }); mkdirSync(join(P, "assets"), { recursive: true });
  const { composer } = await import(`./shorts/${s}.mjs`);
  r = await composer(d, P, { date, deja });
  if (r) { faite = s; break; }
  console.log(`[shorts] ${s} : pas de données utilisables`);
}
if (!r) { console.log("[shorts] aucune série utilisable aujourd'hui, pas de Short"); process.exit(0); }
writeFileSync(join(P, "hyperframes.json"), JSON.stringify({ paths: { blocks: "compositions", components: "compositions/components", assets: "assets" } }, null, 1));
writeFileSync(join(P, "package.json"), JSON.stringify({ name: "short", private: true, type: "module" }, null, 1));

// Rendu (Chrome sans écran + FFmpeg), sans télémétrie.
const env = { ...process.env, HYPERFRAMES_NO_TELEMETRY: "1", DO_NOT_TRACK: "1", HYPERFRAMES_SKIP_SKILLS: "1" };
if (process.env.RENDU !== "0") execFileSync("npx", ["--yes", HF, "render", "--quality", process.env.QUALITE ?? "delivery", "-o", "../reel.mp4"], { cwd: P, env, stdio: "inherit" });

writeFileSync(join(OUT, "titre.txt"), r.titre.slice(0, 100));
writeFileSync(join(OUT, "legende.txt"), r.legende);
writeFileSync(join(OUT, "choix.json"), JSON.stringify(r.choix, null, 1));
writeFileSync(join(OUT, "serie.txt"), faite);
console.log(`[shorts] ${faite} : ${r.resume}`);
if (process.env.RENDU !== "0" && (!existsSync(join(OUT, "reel.mp4")) || statSync(join(OUT, "reel.mp4")).size < 100000)) process.exit(1);
