// Transmet à GitHub les décisions prises sur la page pilote (quandacheter.com/pilote/admin, protégée par mot de passe).
// Lit les nouvelles lignes de la table D1 « decisions », puis pour chacune :
//   PR « ok »  → commentaire, fusion, suppression de la branche, publication du site ;
//   PR « non » → commentaire, fermeture ;
//   réponse, ou « ok » / « non » sur un ticket → commentaire.
// Ouvre aussi un ticket « demande » pour chaque message libre (table « demandes », bouton « Écrire au pilote »).
// Note chaque décision dans pilote/decisions.json (lu par le pilote : c'est la voix du propriétaire).
// Workflow : .github/workflows/pilote-decisions.yml.
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const { CLOUDFLARE_API_TOKEN: CF, CLOUDFLARE_ACCOUNT_ID: ACC, GH_TOKEN, GITHUB_REPOSITORY: REPO = "qservais/quand-acheter" } = process.env;
const D1 = "0370363f-79f1-4157-b4c7-3db010b64a5c";
const fichier = new URL("./decisions.json", import.meta.url);
const etat = existsSync(fichier) ? JSON.parse(readFileSync(fichier, "utf8")) : { dernier: 0, liste: [] };

async function sql(q, params = []) {
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${ACC}/d1/database/${D1}/query`, {
    method: "POST", headers: { Authorization: `Bearer ${CF}`, "Content-Type": "application/json" }, body: JSON.stringify({ sql: q, params }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.success === false) throw new Error(`D1 ${r.status} ${JSON.stringify(j.errors ?? j).slice(0, 300)}`);
  return j.result[0].results;
}

async function gh(methode, chemin, corps) {
  const r = await fetch(`https://api.github.com/repos/${REPO}/${chemin}`, {
    method: methode, body: corps ? JSON.stringify(corps) : undefined,
    headers: { Authorization: `Bearer ${GH_TOKEN}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "pilote-decisions" },
  });
  const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch { /* texte brut */ }
  return { ok: r.ok, status: r.status, j, message: j?.message ?? t.slice(0, 200) };
}

const MARQUE = "👤 **Le propriétaire, depuis la page pilote**";
const citation = (t) => t ? "\n\n" + t.split("\n").map((l) => "> " + l).join("\n") : "";
const commenter = (n, texte) => gh("POST", `issues/${n}/comments`, { body: `${MARQUE} : ${texte}` });

async function appliquer(d) {
  const cible = await gh("GET", `issues/${d.numero}`);
  if (!cible.ok) return `introuvable (${cible.status})`;
  const estPR = Boolean(cible.j.pull_request);
  if (cible.j.state !== "open") return `déjà ${estPR && cible.j.pull_request.merged_at ? "fusionnée" : "fermé(e)"}, rien fait`;

  if (d.choix === "reponse" || !estPR) {
    const mot = d.choix === "ok" ? "d'accord avec la recommandation." : d.choix === "non" ? "non." : "réponse.";
    const c = await commenter(d.numero, mot + citation(d.texte));
    return c.ok ? "commentaire posté" : `commentaire refusé (${c.message})`;
  }

  const pr = await gh("GET", `pulls/${d.numero}`);
  if (!pr.ok) return `PR illisible (${pr.status})`;
  // Seulement les PR nées dans ce dépôt (pas celles d'inconnus, venues d'un fork).
  if (pr.j.head.repo?.full_name !== REPO) { await commenter(d.numero, `${d.choix === "ok" ? "accepté" : "refusé"}, mais cette PR vient d'un autre dépôt : rien n'est fait automatiquement.`); return "PR d'un fork, rien fait"; }

  if (d.choix === "non") {
    await commenter(d.numero, "refusé." + citation(d.texte));
    const f = await gh("PATCH", `pulls/${d.numero}`, { state: "closed" });
    return f.ok ? "refusée et fermée" : `fermeture refusée (${f.message})`;
  }

  await commenter(d.numero, "accepté. Fusion." + citation(d.texte));
  const m = await gh("PUT", `pulls/${d.numero}/merge`, { merge_method: "merge", sha: pr.j.head.sha });
  if (!m.ok) {
    await commenter(d.numero, `accepté, mais la fusion a échoué (${m.message}). Le pilote s'en occupe à son prochain passage.`);
    return `acceptée, fusion impossible (${m.message})`;
  }
  await gh("DELETE", `git/refs/heads/${encodeURIComponent(pr.j.head.ref).replace(/%2F/g, "/")}`);
  // Une fusion faite par le jeton du workflow ne déclenche pas la publication : on la lance.
  const p = await gh("POST", "actions/workflows/publier.yml/dispatches", { ref: "main" });
  return `acceptée et fusionnée${p.ok ? ", publication lancée" : ` (publication non lancée : ${p.message})`}`;
}

// Une demande libre (« Écrire au pilote ») devient un ticket « demande ». Le ticket sert à la conversation ;
// la trace qui fait foi est l'entrée de decisions.json (n'importe qui peut ouvrir un ticket dans un dépôt public).
async function ouvrirDemande(m) {
  const ligne = m.texte.split("\n").find((l) => l.trim()) ?? "";
  const titre = "Demande : " + (ligne.length > 80 ? ligne.slice(0, 79).trimEnd() + "…" : ligne);
  const corps = `${MARQUE} (demande n° ${m.id}, ${m.cree.slice(0, 16).replace("T", " ")} UTC)${citation(m.texte)}\n\n` +
    "_Le pilote la traite à son prochain passage quotidien et répond ici. Ce qui demande un compte, des conditions à accepter ou un paiement revient au propriétaire._";
  const r = await gh("POST", "issues", { title: titre, body: corps, labels: ["demande"] });
  return r.ok ? { numero: r.j.number, resultat: "ticket ouvert" } : { numero: null, resultat: `ticket refusé (${r.message})` };
}

if (!CF || !ACC || !GH_TOKEN) { console.log("Clés manquantes : rien à faire."); process.exit(0); }
const absente = (e) => { if (/no such table/i.test(e.message)) return []; throw e; };
const lignes = await sql("SELECT id, cree, numero, type, choix, texte FROM decisions WHERE id > ? ORDER BY id LIMIT 50", [etat.dernier]).catch(absente);

for (const d of lignes) {
  let resultat;
  try { resultat = await appliquer(d); } catch (e) { resultat = `erreur : ${e.message}`; }
  console.log(`#${d.numero} ${d.choix} → ${resultat}`);
  etat.liste.unshift({ id: d.id, cree: d.cree, numero: d.numero, type: d.type, choix: d.choix, texte: d.texte, resultat, transmis: new Date().toISOString() });
  etat.dernier = d.id;
}
etat.liste = etat.liste.slice(0, 100);

etat.demandes ??= []; etat.derniereDemande ??= 0;
const demandes = await sql("SELECT id, cree, texte FROM demandes WHERE id > ? ORDER BY id LIMIT 20", [etat.derniereDemande]).catch(absente);
for (const m of demandes) {
  let o;
  try { o = await ouvrirDemande(m); } catch (e) { o = { numero: null, resultat: `erreur : ${e.message}` }; }
  console.log(`demande ${m.id} → ${o.resultat}${o.numero ? " #" + o.numero : ""}`);
  if (!o.numero) break; // on réessaiera à la prochaine heure, sans sauter de demande
  etat.demandes.unshift({ id: m.id, cree: m.cree, texte: m.texte, ticket: o.numero, transmis: new Date().toISOString() });
  etat.derniereDemande = m.id;
}
etat.demandes = etat.demandes.slice(0, 100);

if (lignes.length || demandes.length) writeFileSync(fichier, JSON.stringify(etat, null, 1) + "\n");
console.log(`${lignes.length} décision(s), ${demandes.length} demande(s) transmise(s).`);
