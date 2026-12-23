// Horloge de secours : GitHub ne lance plus les horaires (schedule) de ce dépôt depuis le 9 décembre 2026 (05:51 UTC),
// alors que les lancements manuels et les push marchent. Francky (serveur/horloge.sh) pousse chaque heure à :50 un commit
// sur la branche « horloge » ; ce push lance .github/workflows/horloge.yml, qui lance ce script sur une copie de main.
// Pour chaque workflow de main : le dernier de ses horaires (cron, UTC) tombé dans la fenêtre ; s'il n'a eu aucune exécution
// depuis (quel que soit l'événement : horaire, lancement à la main, push), il est lancé (workflow_dispatch, ref main).
// Un workflow qui déclare l'entrée « horloge » la reçoit (le cron remplacé) pour se conduire comme un passage programmé.
// Si le planificateur de GitHub revient, ses passages comptent : rien n'est lancé deux fois, et les horaires de moins de
// 20 minutes lui sont laissés (il a souvent quelques minutes de retard) ; le passage suivant les reprend s'il les a sautés.
// Aucune dépendance (Node 20+, gh et yq des machines GitHub). HORLOGE_ESSAI=1 : affiche sans rien lancer.
import { readFileSync, readdirSync, appendFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const R = process.env.R || "qservais/quand-acheter";
const DOSSIER = process.env.HORLOGE_DOSSIER || ".github/workflows";
const ESSAI = process.env.HORLOGE_ESSAI === "1" || process.env.HORLOGE_ESSAI === "true";
const MAINTENANT = process.env.HORLOGE_MAINTENANT ? new Date(process.env.HORLOGE_MAINTENANT) : new Date();
// Fenêtre : une heure entre deux passages, plus une demi-heure de recouvrement (un horaire déjà servi n'est pas relancé).
const FENETRE = 90, MARGE = 20, VIVANT_H = 3, MIN = 60_000;

const gh = (...a) => execFileSync("gh", a, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const hm = (d) => d.toISOString().slice(11, 16);
const jhm = (d) => d.toISOString().slice(0, 16).replace("T", " ");

// Un champ de cron (« * », « 5 », « 4-21 », « */6 », « 1,15 », « 4-21/2 ») en ensemble de valeurs.
function champ(expr, min, max) {
  const s = new Set();
  for (const part of expr.split(",")) {
    const [r, p] = part.split("/"), pas = p ? Number(p) : 1;
    let a, b;
    if (r === "*") [a, b] = [min, max];
    else if (r.includes("-")) [a, b] = r.split("-").map(Number);
    else [a, b] = [Number(r), p ? max : Number(r)];
    if (![a, b, pas].every(Number.isInteger) || pas < 1) throw new Error(`champ illisible « ${expr} »`);
    for (let v = a; v <= b; v += pas) s.add(v);
  }
  return s;
}
function lireCron(cron) {
  const f = cron.trim().split(/\s+/);
  if (f.length !== 5) throw new Error(`cron illisible « ${cron} »`);
  const dow = champ(f[4], 0, 7);
  if (dow.has(7)) dow.add(0);
  return { cron, mi: champ(f[0], 0, 59), h: champ(f[1], 0, 23), dom: champ(f[2], 1, 31), mo: champ(f[3], 1, 12), dow, libreJ: f[2] === "*" || f[4] === "*" };
}
function tombe(c, d) {
  if (!c.mi.has(d.getUTCMinutes()) || !c.h.has(d.getUTCHours()) || !c.mo.has(d.getUTCMonth() + 1)) return false;
  const j = c.dom.has(d.getUTCDate()), s = c.dow.has(d.getUTCDay());
  return c.libreJ ? j && s : j || s; // comme cron : jour du mois OU de la semaine quand les deux sont donnés
}

// Garde « horaire déjà servi » : node scripts/horloge.mjs deja <fichier du workflow> "<cron>"   (GH_TOKEN, R, GITHUB_RUN_ID, GITHUB_OUTPUT)
// Le planificateur de GitHub livre parfois un horaire 5 à 20 heures après que cette horloge l'a servi. En première étape d'un passage
// « schedule », la garde écrit oui=1 si un lancement de l'horloge pour ce même cron (titre de l'exécution « … (horloge <cron>) », donné par
// run-name dans le workflow), créé depuis la dernière échéance du cron, a réussi ou tourne encore : le passage en retard ne refait rien.
// Au moindre doute (cron illisible, API muette, titre absent), elle n'écrit rien et le passage a lieu : un doublon vaut mieux qu'un passage manqué.
if (process.argv[2] === "deja") {
  const f = process.argv[3], cron = (process.argv[4] ?? "").trim();
  try {
    const c = lireCron(cron);
    let du = null;
    for (let t = Math.floor(MAINTENANT / MIN) * MIN, n = 0; !du && n < 400 * 24 * 60; t -= MIN, n++) if (tombe(c, new Date(t))) du = new Date(t);
    if (!du) throw new Error("aucune échéance trouvée");
    const runs = JSON.parse(gh("api", `repos/${R}/actions/workflows/${f}/runs?per_page=30&event=workflow_dispatch&created=${encodeURIComponent(`>=${du.toISOString().slice(0, 19)}Z`)}`,
      "--jq", "[.workflow_runs[] | {id, status, conclusion, created_at, display_title}]"));
    const servi = runs.find((r) => String(r.id) !== String(process.env.GITHUB_RUN_ID) && new Date(r.created_at) >= du
      && String(r.display_title ?? "").includes(`(horloge ${cron})`) && (r.status !== "completed" || r.conclusion === "success"));
    if (servi) {
      console.log(`Horaire « ${cron} » (échéance ${jhm(du)} UTC) déjà servi par l'horloge de secours à ${hm(new Date(servi.created_at))} UTC (exécution ${servi.id}) : ce passage en retard ne fait rien.`);
      if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, "oui=1\n");
    } else console.log(`Horaire « ${cron} » (échéance ${jhm(du)} UTC) : pas servi par l'horloge de secours, le passage a lieu.`);
  } catch (e) { console.log(`Garde « déjà servi » sans réponse (${String(e.stderr || e.message).trim().split("\n")[0]}) : le passage a lieu.`); }
  process.exit(0);
}

// Planificateur de GitHub : vivant s'il a lancé quelque chose ces dernières heures.
let dernierHoraire = "";
try { dernierHoraire = gh("api", `repos/${R}/actions/runs?event=schedule&per_page=1`, "--jq", ".workflow_runs[0].created_at // \"\""); } catch {}
const vivant = !!dernierHoraire && MAINTENANT - new Date(dernierHoraire) < VIVANT_H * 3600_000;
const debut = new Date(Math.floor((MAINTENANT - FENETRE * MIN) / MIN) * MIN);
const fin = new Date(Math.floor((MAINTENANT - (vivant ? MARGE : 0) * MIN) / MIN) * MIN);

console.log(`Horloge de secours — ${jhm(MAINTENANT)} UTC${ESSAI ? " (essai : rien n'est lancé)" : ""}`);
console.log(`Planificateur GitHub : ${vivant ? `actif (dernier horaire ${jhm(new Date(dernierHoraire))} UTC), horaires de moins de ${MARGE} min laissés à GitHub` : `muet${dernierHoraire ? ` depuis ${jhm(new Date(dernierHoraire))} UTC` : ""}`}`);
console.log(`Fenêtre : horaires tombés après ${hm(debut)} et jusqu'à ${hm(fin)} UTC\n`);

const lignes = [], lances = [];
let erreurs = 0;
const noter = (f, etat, detail) => { lignes.push({ f, etat, detail }); console.log(`${f.padEnd(24)} ${etat.padEnd(12)} ${detail}`); };

for (const f of readdirSync(DOSSIER).filter((x) => /\.ya?ml$/.test(x)).sort()) {
  let w;
  try { w = JSON.parse(execFileSync("yq", ["-o=json", ".", `${DOSSIER}/${f}`], { encoding: "utf8" })); }
  catch (e) { noter(f, "illisible", String(e.message).split("\n")[0]); erreurs++; continue; }
  let on = w.on ?? w[true] ?? {}; // « on » devient true pour les lecteurs YAML 1.1
  if (typeof on === "string") on = { [on]: null };
  if (Array.isArray(on)) on = Object.fromEntries(on.map((k) => [k, null]));
  const horaires = (on.schedule || []).map((s) => s.cron).filter(Boolean);
  if (!horaires.length) continue;
  // Dernier horaire tombé dans la fenêtre (tous les cron du workflow confondus).
  let du = null, cronDu = "";
  try {
    const crons = horaires.map(lireCron);
    for (let t = fin.getTime(); t > debut.getTime() && !du; t -= MIN) {
      const c = crons.find((c) => tombe(c, new Date(t)));
      if (c) { du = new Date(t); cronDu = c.cron; }
    }
  } catch (e) { noter(f, "sauté", e.message); continue; }
  if (!du) continue;
  const quand = `dû ${hm(du)} (${cronDu})`;
  if (!("workflow_dispatch" in on)) { noter(f, "sauté", `${quand} : pas de workflow_dispatch, impossible à lancer`); continue; }
  const entrees = on.workflow_dispatch?.inputs || {};
  const obligatoires = Object.entries(entrees).filter(([, v]) => v?.required === true && (v.default === undefined || v.default === null || v.default === "")).map(([k]) => k);
  if (obligatoires.length) { noter(f, "sauté", `${quand} : entrée obligatoire (${obligatoires.join(", ")})`); continue; }
  let etat, dernier;
  try {
    [etat, dernier] = JSON.parse(gh("api", `repos/${R}/actions/workflows/${f}`, "--jq", "[.state]")).concat(
      JSON.parse(gh("api", `repos/${R}/actions/workflows/${f}/runs?per_page=1`, "--jq", "[.workflow_runs[0] // null]")));
  } catch (e) { noter(f, "erreur", `${quand} : lecture impossible (${String(e.stderr || e.message).trim().split("\n")[0]})`); erreurs++; continue; }
  if (etat !== "active") { noter(f, "sauté", `${quand} : workflow ${etat}`); continue; }
  if (dernier && new Date(dernier.created_at) >= du) { noter(f, "déjà passé", `${quand} : ${dernier.event} à ${hm(new Date(dernier.created_at))}`); continue; }
  const avecHorloge = "horloge" in entrees;
  if (ESSAI) { noter(f, "à lancer", `${quand}${avecHorloge ? `, entrée horloge` : ""} (essai)`); continue; }
  try {
    const a = ["api", "-X", "POST", `repos/${R}/actions/workflows/${f}/dispatches`, "-f", "ref=main"];
    if (avecHorloge) a.push("-f", `inputs[horloge]=${cronDu}`);
    const envoi = new Date();
    gh(...a);
    lances.push({ f, envoi });
    noter(f, "lancé", `${quand}${avecHorloge ? ", entrée horloge" : ""}`);
  } catch (e) { noter(f, "erreur", `${quand} : lancement refusé (${String(e.stderr || e.message).trim().split("\n")[0]})`); erreurs++; }
}
if (!lignes.length) console.log("Aucun horaire tombé dans la fenêtre.");

// Chaque lancement doit apparaître : le passage suivant le voit alors comme « déjà passé » (jamais deux lancements pour un horaire).
for (const l of lances) {
  let run = null;
  for (let i = 0; i < 12 && !run; i++) {
    await new Promise((r) => setTimeout(r, 5000));
    try {
      const d = JSON.parse(gh("api", `repos/${R}/actions/workflows/${l.f}/runs?per_page=1&event=workflow_dispatch`, "--jq", "[.workflow_runs[0] // null]"))[0];
      if (d && new Date(d.created_at) >= new Date(l.envoi - 10_000)) run = d;
    } catch {}
  }
  if (run) console.log(`${l.f.padEnd(24)} démarré      ${run.html_url} (${run.status})`);
  else { console.log(`${l.f.padEnd(24)} pas vu       aucune exécution visible après une minute`); erreurs++; }
}

if (process.env.GITHUB_STEP_SUMMARY) {
  const t = [`### Horloge de secours — ${jhm(MAINTENANT)} UTC`, "", `Planificateur GitHub : ${vivant ? "actif" : "muet"} · fenêtre ${hm(debut)} → ${hm(fin)} UTC`, ""];
  if (lignes.length) t.push("| Workflow | État | Détail |", "|---|---|---|", ...lignes.map((l) => `| ${l.f} | ${l.etat} | ${l.detail.replace(/\|/g, "\\|")} |`));
  else t.push("Aucun horaire tombé dans la fenêtre.");
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, t.join("\n") + "\n");
}
if (erreurs) process.exit(1);
