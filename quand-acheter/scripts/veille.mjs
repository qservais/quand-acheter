// Veille (workflow veille.yml, trois fois par jour) : vérifie que le serveur OVH, le relevé, la publication et les deux sites tournent.
// Un problème : un ticket « Veille : quelque chose ne tourne plus » (étiquette alerte) qui mentionne le propriétaire, mis à jour s'il change.
// Plus de problème : le ticket est fermé. Un changement fusionné resté sans publication : la publication est relancée.
// node scripts/veille.mjs <copie de donnees-bol> <date du dernier dépôt de donnees-archives>   (GH_TOKEN, GITHUB_REPOSITORY)
import fs from "node:fs/promises";
import path from "node:path";
import { alertes, bilan } from "./bilan-releve.mjs";
import { MERCHANTS } from "../config/merchants.mjs";
const [BOL, ARCH] = process.argv.slice(2);
const REPO = process.env.GITHUB_REPOSITORY || "qservais/quand-acheter", TOKEN = process.env.GH_TOKEN, ESSAI = process.env.VEILLE_ESSAI === "1";
const TITRE = "Veille : quelque chose ne tourne plus", MOI = "@qservais";
const heures = (d) => (Date.now() - Date.parse(d)) / 36e5;
const lire = async (f) => { try { return JSON.parse(await fs.readFile(path.join(BOL, f), "utf8")); } catch { return null; } };
async function gh(methode, chemin, corps) {
  const r = await fetch(`https://api.github.com/repos/${REPO}/${chemin}`, { method: methode, body: corps ? JSON.stringify(corps) : undefined,
    headers: { Authorization: `Bearer ${TOKEN}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "veille" } });
  const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch { /* texte */ }
  if (!r.ok) throw new Error(`GitHub ${methode} ${chemin} : ${r.status} ${j?.message ?? t.slice(0, 120)}`);
  return j;
}
const pb = [], notes = [];

// 1. Serveur OVH : flux bol et Awin (toutes les deux heures), état de la machine, anciens prix.
const bol = await lire("bol-flux.json"), awin = await lire("awin-flux.json"), etat = await lire("etat.json");
const n = (x) => Object.keys(x?.p ?? {}).length;
if (!bol) pb.push("Serveur : pas de relevé du flux bol dans la branche donnees-bol.");
else if (heures(bol.genere) > 5) pb.push(`Serveur : le flux bol n'a pas été relu depuis ${Math.round(heures(bol.genere))} h (relevé du ${bol.genere}, un passage toutes les deux heures).`);
else if (n(bol) < 2500) pb.push(`Serveur : le flux bol n'a trouvé que ${n(bol)} produits suivis (environ 5 900 d'habitude).`);
else notes.push(`flux bol : ${n(bol)} produits, il y a ${Math.round(heures(bol.genere))} h`);
// Groupe du flux bol en échec (null), chute de plus de 20 % depuis le passage précédent (avant, écrit par bol-flux.mjs ; absent : pas de contrôle).
const echecs = Object.entries(bol?.groupes ?? {}).filter(([, v]) => v === null).map(([g]) => g);
if (echecs.length) pb.push(`Serveur : flux bol, ${echecs.length > 1 ? "groupes" : "groupe"} en échec au dernier passage : ${echecs.join(", ")} (journal : /home/bolflux/bol-flux.log).`);
if (bol?.avant > 0 && n(bol) < 0.8 * bol.avant) pb.push(`Serveur : le flux bol n'a trouvé que ${n(bol)} produits suivis, contre ${bol.avant} au passage précédent.`);
if (!awin) pb.push("Serveur : pas de relevé des flux Awin dans la branche donnees-bol.");
else if (heures(awin.genere) > 14) pb.push(`Serveur : les flux Awin n'ont pas été relus depuis ${Math.round(heures(awin.genere))} h.`);
else if (!(awin.v >= 2)) pb.push("Serveur : le lecteur Awin est une ancienne version (flux d'occasion non écartés) : ses prix sont ignorés.");
else if (n(awin) < 500) pb.push(`Serveur : les flux Awin n'ont trouvé que ${n(awin)} produits suivis (environ 1 600 chez Coolblue d'habitude).`);
else notes.push(`flux Awin : ${n(awin)} produits`);
// Catalogue belge (création de fiches, prix des fiches sans code-barres) : écrit au même passage que awin-flux.json.
const catalogue = await lire("catalogue.json"), nc = Object.values(catalogue?.c ?? {}).reduce((a, l) => a + l.length, 0);
if (awin && heures(awin.genere) <= 14 && (!catalogue || heures(catalogue.genere) > 14)) pb.push("Serveur : le catalogue des flux belges (catalogue.json) n'a pas été écrit au dernier passage.");
else if (catalogue && nc < 8000) pb.push(`Serveur : le catalogue des flux belges ne compte que ${nc} produits (environ 16 600 chez Coolblue d'habitude).`);
else if (catalogue) notes.push(`catalogue belge : ${nc} produits`);
if (etat) {
  if (etat.disque >= 85) pb.push(`Serveur : disque plein à ${etat.disque} %.`);
  if (etat.bol === false) pb.push("Serveur : le dernier passage du flux bol a échoué (journal : /home/bolflux/bol-flux.log).");
  if (etat.awin === false) pb.push("Serveur : le dernier passage des flux Awin a échoué (journal : /home/bolflux/bol-flux.log).");
  notes.push(`disque ${etat.disque} %${etat.redemarrage ? ", redémarrage prévu à 23:30" : ""}`);
}
// Relevé de nuit du serveur (serveur/releve.sh) : un dépôt par jour ; un relevé raté là-bas est refait par GitHub, mais doit se voir.
let rel = null; try { rel = JSON.parse(process.env.RELEVE_ETAT || "null"); } catch { /* illisible */ }
if (!rel) notes.push("relevé du serveur : pas encore de dépôt");
else if (heures(rel.genere) > 30) pb.push(`Serveur : pas de relevé de nuit déposé depuis ${Math.round(heures(rel.genere))} h (branche donnees-releve, journal /home/bolflux/releve.log) ; GitHub le fait à sa place.`);
else { const rates = Object.entries(rel.scripts ?? {}).filter(([, v]) => v !== "ok").map(([k]) => k);
  if (rates.length) pb.push(`Serveur : relevé de nuit raté pour ${rates.join(", ")} (journal /home/bolflux/releve.log) ; GitHub l'a refait.`);
  else notes.push(`relevé du serveur : ${Object.keys(rel.scripts ?? {}).join(", ")}`); }
if (!ARCH) pb.push("Serveur : pas de branche donnees-archives (anciens prix).");
else if (heures(ARCH) > 14) pb.push(`Serveur : pas d'anciens prix déposés depuis ${Math.round(heures(ARCH))} h (passage toutes les 6 heures).`);

// 2. Workflows : dernier relevé et dernière publication terminés en échec.
const dernier = async (w) => (await gh("GET", `actions/workflows/${w}/runs?per_page=5`)).workflow_runs ?? [];
const releves = await dernier("collect-prices.yml"), pubs = await dernier("publier.yml");
const fini = (l) => l.find((r) => r.status === "completed" && r.conclusion !== "cancelled");
if (fini(releves)?.conclusion === "failure") pb.push(`Relevé : le dernier passage a échoué (${fini(releves).html_url}).`);
if (fini(pubs)?.conclusion === "failure") pb.push(`Publication : la dernière a échoué (${fini(pubs).html_url}).`);

// 3. Relevé quotidien : fait avant 10 h UTC (sauf s'il tourne encore).
if (!releves.some((r) => r.status !== "completed")) try {
  const meta = JSON.parse(await fs.readFile(new URL("../data/meta.json", import.meta.url), "utf8"));
  const auj = new Date().toISOString().slice(0, 10);
  if (new Date().getUTCHours() >= 10 && meta.lastRun?.slice(0, 10) !== auj) pb.push(`Relevé : pas de relevé des prix aujourd'hui (dernier : ${meta.lastRun}).`);
} catch { pb.push("Relevé : data/meta.json illisible."); }

// 3 bis. Chaque marchand : la moitié de ses fiches au moins relevées ces 5 derniers jours (une fiche sans prix depuis 10 jours quitte le site).
// Un marchand dont plus aucune fiche n'est à jour (refus du site, programme arrêté) n'est plus qu'une note : il n'y a rien à relancer.
try {
  const D = new URL("../data/products/", import.meta.url), t = {}, fiches = [];
  for (const f of await fs.readdir(D)) {
    const r = JSON.parse(await fs.readFile(new URL(f, D), "utf8")), x = (t[r.merchant] ||= { n: 0, j5: 0, j10: 0, dernier: "" }), j = heures(r.lastSeen ?? 0) / 24;
    x.n++; if (j < 5) x.j5++; if (j < 10) x.j10++; if ((r.lastSeen ?? "") > x.dernier) x.dernier = r.lastSeen;
    fiches.push({ merchant: r.merchant, history: r.history });
  }
  // 3 ter. Hier, journée complète : un magasin tombé de plus de la moitié (fiches relevées, offres revues), signalé dès le lendemain
  // (scripts/bilan-releve.mjs). Le relevé du matin restait vert quand un magasin entier était sauté. Magasins arrêtés exprès : pas d'alerte.
  const hier = new Date(Date.now() - 864e5).toISOString().slice(0, 10), arretes = new Set(MERCHANTS.filter((m) => m.disabled).map((m) => m.id));
  const offres = JSON.parse(await fs.readFile(new URL("../data/offers.json", import.meta.url), "utf8")).offers;
  for (const a of alertes(bilan(fiches, offres, hier), hier, arretes)) pb.push(`Relevé : ${a}.`);
  for (const [m, x] of Object.entries(t)) {
    if (x.n < 100 || x.j5 >= x.n / 2) continue;
    if (!x.j10) notes.push(`${m} : plus relevé depuis le ${x.dernier} (${x.n} fiches hors ligne)`);
    else pb.push(`Relevé : ${m} n'a que ${x.j5} fiches sur ${x.n} relevées ces 5 derniers jours (dernier relevé le ${x.dernier}) ; ses fiches quittent le site après 10 jours sans prix.`);
  }
} catch (e) { pb.push(`Relevé : fiches illisibles (${e.message}).`); }

// 4. Un changement du site fusionné depuis la dernière publication, sans publication en cours : on la relance.
const commits = await gh("GET", "commits?sha=main&per_page=40");
const i = commits.findIndex((c) => /^Publication du /.test(c.commit.message));
if (i > 0 && !pubs.some((r) => r.status !== "completed")) {
  const cmp = await gh("GET", `compare/${commits[i].sha}...main`);
  const site = (cmp.files ?? []).some((f) => f.filename.startsWith("quand-acheter/") && !f.filename.startsWith("quand-acheter/pilote/") && f.filename !== "quand-acheter/publication.json");
  const plusVieux = commits[i - 1].commit.committer.date;
  if (site && heures(plusVieux) > 1.5) {
    if (ESSAI) notes.push("publication en retard (essai : pas relancée)");
    else { await gh("POST", "actions/workflows/publier.yml/dispatches", { ref: "main" }); notes.push(`publication relancée (changements du ${plusVieux} pas encore en ligne)`); }
  }
}

// 5. Les deux sites répondent.
for (const u of ["https://quandacheter.com/", "https://wanneerkopen.com/", "https://quandacheter.com/meilleur-moment-pour-acheter/smartphones/"]) {
  try { const r = await fetch(u, { redirect: "follow", signal: AbortSignal.timeout(20000) }); if (r.status !== 200) pb.push(`Site : ${u} répond ${r.status}.`); }
  catch (e) { pb.push(`Site : ${u} ne répond pas (${e.message}).`); }
}

console.log(pb.length ? `Problèmes :\n- ${pb.join("\n- ")}` : "Tout tourne.");
console.log(`Notes : ${notes.join(" · ") || "—"}`);
if (ESSAI) process.exit(0);

// Ticket d'alerte : un seul, ouvert tant qu'un problème dure.
const ouverts = await gh("GET", "issues?state=open&labels=alerte&per_page=50");
const ticket = ouverts.find((t) => t.title === TITRE);
const corps = `${MOI} la veille a trouvé ${pb.length > 1 ? "ces problèmes" : "ce problème"} :\n\n- ${pb.join("\n- ")}\n\nVérifié le ${new Date().toISOString().slice(0, 16).replace("T", " à ")} UTC. Ce ticket se ferme tout seul quand tout tourne à nouveau.`;
if (pb.length && !ticket) await gh("POST", "issues", { title: TITRE, body: corps, labels: ["alerte"] });
else if (pb.length && ticket && ticket.body.split("\n\nVérifié")[0] !== corps.split("\n\nVérifié")[0]) {
  await gh("PATCH", `issues/${ticket.number}`, { body: corps });
  await gh("POST", `issues/${ticket.number}/comments`, { body: `${MOI} la liste des problèmes a changé :\n\n- ${pb.join("\n- ")}` });
} else if (!pb.length && ticket) {
  await gh("POST", `issues/${ticket.number}/comments`, { body: "Tout tourne à nouveau. Ticket fermé par la veille." });
  await gh("PATCH", `issues/${ticket.number}`, { state: "closed" });
}
