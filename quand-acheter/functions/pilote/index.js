// Page pilote : ce que le pilote propose (PR « proposition »), ce qu'il demande (tickets « à décider »), les alertes,
// son dernier journal, et vos décisions. Protégée par _middleware.js. Les données GitHub sont lues par votre navigateur
// (API publique), les décisions partent vers /pilote/decision.
const REPO = "qservais/quand-acheter";

const page = (nonce) => `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><title>Pilote — vos décisions</title>
<style nonce="${nonce}">
:root{--fond:#f6f5f1;--carte:#fff;--encre:#1d1d1b;--doux:#6b6a63;--ligne:#e2e0d8;--vert:#1f7a4d;--rouge:#b3261e;--bleu:#1f4e8c}
*{box-sizing:border-box}body{margin:0;font:16px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;background:var(--fond);color:var(--encre)}
main{max-width:760px;margin:0 auto;padding:20px 16px 60px}h1{font-size:1.5rem;margin:.2em 0}h2{font-size:1.1rem;margin:2em 0 .6em;display:flex;gap:.5em;align-items:baseline}
h2 .n{font-weight:400;color:var(--doux);font-size:.95rem}.intro{color:var(--doux);margin:0 0 1em}
.carte{background:var(--carte);border:1px solid var(--ligne);border-radius:10px;padding:14px 16px;margin:10px 0}
.titre{font-weight:600;margin:0 0 4px}.meta{color:var(--doux);font-size:.85rem;margin:0 0 8px}.meta a{color:var(--bleu)}
details{margin:6px 0}summary{cursor:pointer;color:var(--bleu);font-size:.9rem}.texte{white-space:pre-wrap;font-size:.9rem;background:#faf9f6;border-radius:6px;padding:10px;margin-top:6px;max-height:360px;overflow:auto}
.actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}button{font:inherit;font-size:.95rem;border-radius:8px;border:1px solid var(--ligne);background:#fff;padding:8px 14px;cursor:pointer;min-height:40px}
button.ok{background:var(--vert);border-color:var(--vert);color:#fff}button.non{color:var(--rouge);border-color:#e6c3c0}button:disabled{opacity:.5;cursor:default}
textarea{width:100%;font:inherit;font-size:.95rem;border:1px solid var(--ligne);border-radius:8px;padding:8px;min-height:80px;margin-top:8px}
.etat{font-size:.9rem;margin-top:8px}.etat.bon{color:var(--vert)}.etat.mauvais{color:var(--rouge)}.vide{color:var(--doux);font-style:italic}
.avert{background:#fff8e6;border:1px solid #f0dfae;border-radius:8px;padding:10px 12px;font-size:.88rem;margin:12px 0}
table{width:100%;border-collapse:collapse;font-size:.88rem}td{padding:6px 4px;border-top:1px solid var(--ligne);vertical-align:top}
</style></head><body><main>
<h1>Pilote — vos décisions</h1>
<p class="intro">Ce que le pilote attend de vous. Chaque choix est transmis à GitHub en 3 heures au plus, puis le pilote en tient compte à son passage suivant.</p>
<div class="avert">Le dépôt est public : ce que vous écrivez ici sera visible sur GitHub. N'y mettez ni montant, ni mot de passe, ni donnée personnelle.</div>
<section id="propositions"><h2>Propositions à accepter <span class="n"></span></h2><p class="intro">« Accepter » fusionne la PR et met le site à jour. « Refuser » la ferme.</p><div class="liste"><p class="vide">Chargement…</p></div></section>
<section id="questions"><h2>Questions du pilote <span class="n"></span></h2><div class="liste"><p class="vide">Chargement…</p></div></section>
<section id="alertes"><h2>Alertes <span class="n"></span></h2><div class="liste"><p class="vide">Chargement…</p></div></section>
<section id="journal"><h2>Dernier journal</h2><div class="liste"><p class="vide">Chargement…</p></div></section>
<section id="historique"><h2>Vos décisions récentes</h2><div class="liste"><p class="vide">Chargement…</p></div></section>
</main>
<script nonce="${nonce}">
const REPO = ${JSON.stringify(REPO)}, API = "https://api.github.com/repos/" + REPO;
const el = (tag, attrs = {}, ...enfants) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === "texte") e.textContent = v; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v); } for (const c of enfants) if (c != null) e.append(c); return e; };
const date = (d) => new Date(d).toLocaleString("fr-BE", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const gh = async (chemin, accept) => { const r = await fetch(API + chemin, { headers: { Accept: accept ?? "application/vnd.github+json" } }); if (!r.ok) throw new Error("GitHub " + r.status + (r.status === 403 ? " (trop de lectures, réessayez dans une heure)" : "")); return accept ? r.text() : r.json(); };
const remplir = (id, noeuds, vide) => { const s = document.getElementById(id), l = s.querySelector(".liste"); l.replaceChildren(...(noeuds.length ? noeuds : [el("p", { class: "vide", texte: vide })])); const n = s.querySelector(".n"); if (n) n.textContent = noeuds.length ? "(" + noeuds.length + ")" : ""; };
const erreur = (id, e) => document.getElementById(id).querySelector(".liste").replaceChildren(el("p", { class: "etat mauvais", texte: "Impossible de lire : " + e.message }));
const LIBELLES = { ok: "accepté", non: "refusé", reponse: "réponse" };

async function envoyer(numero, type, choix, texte, carte) {
  const etat = carte.querySelector(".etat"), boutons = carte.querySelectorAll("button, textarea");
  boutons.forEach((b) => (b.disabled = true)); etat.className = "etat"; etat.textContent = "Envoi…";
  try {
    const r = await fetch(location.origin + "/pilote/decision", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ numero, type, choix, texte }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.erreur ?? "erreur " + r.status);
    etat.className = "etat bon"; etat.textContent = "C'est noté (" + LIBELLES[choix] + "). Transmis à GitHub dans les 3 heures.";
    historique();
  } catch (e) { etat.className = "etat mauvais"; etat.textContent = "Pas envoyé : " + e.message; boutons.forEach((b) => (b.disabled = false)); }
}

function carte(item, type, enAttente, boutons) {
  const c = el("div", { class: "carte" });
  const corps = (item.body ?? "").trim();
  c.append(el("p", { class: "titre", texte: "#" + item.number + " — " + item.title }));
  c.append(el("p", { class: "meta" }, "Ouvert le " + date(item.created_at) + " par " + item.user.login + " · ", el("a", { href: item.html_url, target: "_blank", rel: "noopener noreferrer", texte: "voir sur GitHub" })));
  if (corps) c.append(el("details", {}, el("summary", { texte: "Lire le détail" }), el("div", { class: "texte", texte: corps.slice(0, 6000) })));
  const etat = el("p", { class: "etat" });
  if (enAttente) { etat.className = "etat bon"; etat.textContent = "Votre décision (" + LIBELLES[enAttente.choix] + ", " + date(enAttente.cree) + ") attend d'être transmise."; c.append(etat); return c; }
  const zone = el("textarea", { placeholder: "Votre réponse au pilote (visible sur GitHub)", maxlength: "1500" }); zone.hidden = true;
  const actions = el("div", { class: "actions" });
  for (const [choix, libelle, classe] of boutons) actions.append(el("button", { class: classe, texte: libelle, onclick: () => {
    if (choix !== "reponse") { if (confirm(libelle + " #" + item.number + " ?")) envoyer(item.number, type, choix, zone.value.trim(), c); return; }
    if (zone.hidden) { zone.hidden = false; zone.focus(); return; }
    if (zone.value.trim()) envoyer(item.number, type, "reponse", zone.value.trim(), c);
  } }));
  c.append(zone, actions, etat);
  return c;
}

let transmis = { dernier: 0, liste: [] }, recentes = [];
const attente = (n) => recentes.find((d) => d.numero === n && d.id > transmis.dernier);

async function historique() {
  try {
    recentes = await (await fetch(location.origin + "/pilote/decision")).json();
    const res = Object.fromEntries((transmis.liste ?? []).map((d) => [d.id, d.resultat]));
    remplir("historique", recentes.length ? [el("table", {}, ...recentes.map((d) => el("tr", {},
      el("td", { texte: date(d.cree) }), el("td", { texte: (d.type === "pr" ? "PR #" : "Ticket #") + d.numero }),
      el("td", { texte: LIBELLES[d.choix] + (d.texte ? " — « " + d.texte.slice(0, 120) + (d.texte.length > 120 ? "…" : "") + " »" : "") }),
      el("td", { texte: d.id <= transmis.dernier ? (res[d.id] ?? "transmise") : "en attente" }))))] : [], "Aucune décision pour l'instant.");
  } catch (e) { erreur("historique", e); }
}

async function charger() {
  try { transmis = JSON.parse(await gh("/contents/quand-acheter/pilote/decisions.json", "application/vnd.github.raw")); } catch { /* pas encore de fichier */ }
  await historique();
  const liste = async (id, label, type, boutons, vide) => {
    try { const items = await gh("/issues?state=open&per_page=50&labels=" + encodeURIComponent(label)); remplir(id, items.map((i) => carte(i, i.pull_request ? "pr" : type, attente(i.number), i.pull_request ? BOUTONS_PR : boutons)), vide); }
    catch (e) { erreur(id, e); }
  };
  const BOUTONS_PR = [["ok", "Accepter", "ok"], ["non", "Refuser", "non"], ["reponse", "Répondre…", ""]];
  const BOUTONS_Q = [["ok", "D'accord avec sa recommandation", "ok"], ["non", "Non", "non"], ["reponse", "Répondre…", ""]];
  await Promise.all([
    liste("propositions", "proposition", "pr", BOUTONS_PR, "Rien à valider."),
    liste("questions", "à décider", "ticket", BOUTONS_Q, "Aucune question en attente."),
    liste("alertes", "alerte", "ticket", [["reponse", "Répondre…", ""]], "Aucune alerte."),
    (async () => {
      try {
        const t = (await gh("/issues?state=open&labels=journal&per_page=1"))[0];
        if (!t) return remplir("journal", [], "Pas de ticket journal.");
        const der = t.comments ? (await gh("/issues/" + t.number + "/comments?per_page=1&page=" + t.comments))[0] : null;
        remplir("journal", der ? [el("div", { class: "carte" }, el("p", { class: "meta" }, date(der.created_at) + " · ", el("a", { href: der.html_url, target: "_blank", rel: "noopener noreferrer", texte: "tout le journal" })), el("div", { class: "texte", texte: der.body }))] : [], "Le pilote n'a encore rien écrit.");
      } catch (e) { erreur("journal", e); }
    })(),
  ]);
}
charger();
</script></body></html>`;

export function onRequestGet() {
  const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));
  return new Response(page(nonce), { headers: {
    "Content-Type": "text/html; charset=utf-8",
    "Content-Security-Policy": `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; connect-src 'self' https://api.github.com; img-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
    "X-Frame-Options": "DENY",
  } });
}
