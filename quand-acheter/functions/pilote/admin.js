// Admin simplifié du pilote (/pilote/admin, protégé par _middleware.js) : un seul écran pour voir l'argent, les clics et le trafic.
// Il ne lit que des sources déjà en place : /pilote/stats (clics D1, visites du matin, ventes bol), /pilote/awin, /pilote/daisycon,
// /pilote/amazon (relevés saisis à la main, saisie rapide ici) et les chiffres Search Console du matin (pilote/metriques/<jour>.gsc.json, dépôt public).
// Tout texte venu d'une source est inséré avec textContent, jamais comme HTML.
const RAW = "https://raw.githubusercontent.com/qservais/quand-acheter/main/quand-acheter/pilote/metriques/";

const page = (nonce) => `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>Admin · QuandAcheter</title>
<style nonce="${nonce}">
:root{--fond:#f6f5f2;--carte:#fff;--texte:#1b1a17;--doux:#6b675f;--ligne:#e7e3db;--rouge:#e8190c;--vert:#1f8a4c;--bleu:#2f5bd3;--jaune:#b7791f;--r:14px}
*{box-sizing:border-box}body{margin:0;background:var(--fond);color:var(--texte);font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased}
header{display:flex;align-items:center;gap:12px;padding:16px 20px;max-width:1180px;margin:auto}
header h1{font-size:18px;margin:0;display:flex;align-items:center;gap:8px}header h1 i{width:22px;height:22px;border-radius:6px;background:var(--rouge);display:inline-block}
header .maj{color:var(--doux);font-size:13px;margin-left:auto}
button,.btn{font:inherit;font-size:14px;border:1px solid var(--ligne);background:var(--carte);color:var(--texte);border-radius:10px;padding:8px 12px;cursor:pointer;text-decoration:none;min-height:40px;display:inline-flex;align-items:center}
button:hover,.btn:hover{border-color:#cfc9bd}button.plein{background:var(--texte);color:#fff;border-color:var(--texte)}
main{max-width:1180px;margin:auto;padding:0 20px 48px;display:grid;gap:16px}
.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
.carte{background:var(--carte);border:1px solid var(--ligne);border-radius:var(--r);padding:16px 18px}
.kpi small{color:var(--doux);font-size:13px;display:block}.kpi b{font-size:30px;font-weight:650;letter-spacing:-.02em;display:block;margin:4px 0 2px;font-variant-numeric:tabular-nums}
.kpi span{font-size:13px;color:var(--doux)}.kpi.argent b{color:var(--vert)}
h2{font-size:15px;margin:0 0 12px;display:flex;align-items:baseline;gap:8px}h2 span{color:var(--doux);font-weight:400;font-size:13px}
.deux{display:grid;grid-template-columns:1.4fr 1fr;gap:16px}.deux.egal{grid-template-columns:1fr 1fr}
table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}td,th{padding:8px 4px;border-bottom:1px solid var(--ligne);text-align:right;font-size:14px}
th{color:var(--doux);font-weight:500;font-size:12px}td:first-child,th:first-child{text-align:left}tr:last-child td{border-bottom:0}
.pastille{display:inline-block;font-size:11px;padding:2px 7px;border-radius:99px;background:#eef3ec;color:var(--vert);margin-left:6px;vertical-align:1px}
.pastille.non{background:#f3efe6;color:var(--doux)}.pastille.att{background:#fbf3e3;color:var(--jaune)}
.legende{display:flex;gap:14px;font-size:12px;color:var(--doux);margin-top:6px}.legende i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px}
svg{display:block;width:100%;height:auto}svg text{font:11px system-ui,sans-serif;fill:var(--doux)}
.l-v{background:#d9d4c8}.l-c{background:var(--bleu)}.l-p{background:var(--vert)}.spark{width:120px}td:has(>.barre){width:40%}
.barre{min-width:4px;height:8px;border-radius:4px;background:var(--bleu);opacity:.85}
.mini{color:var(--doux);font-size:13px}.erreur{color:var(--rouge);font-size:13px}
.sq{background:linear-gradient(90deg,#eee9df,#f6f3ec,#eee9df);background-size:200% 100%;animation:sq 1.2s infinite;border-radius:8px;height:18px;margin:6px 0}
@keyframes sq{to{background-position:-200% 0}}@media (prefers-reduced-motion:reduce){.sq{animation:none}}
form.amz{display:grid;grid-template-columns:repeat(6,1fr) auto;gap:8px;align-items:end;margin-top:12px}
form.amz label{font-size:12px;color:var(--doux);display:grid;gap:3px}form.amz input,form.amz select{font:inherit;font-size:14px;padding:7px 8px;border:1px solid var(--ligne);border-radius:8px;min-height:40px;width:100%}
details summary{cursor:pointer;color:var(--bleu);font-size:14px;margin-top:8px}
.toast{position:fixed;bottom:18px;left:50%;transform:translateX(-50%);background:var(--texte);color:#fff;padding:10px 16px;border-radius:10px;font-size:14px}
@media (max-width:860px){.kpis{grid-template-columns:1fr 1fr}.deux,.deux.egal{grid-template-columns:1fr}.kpi b{font-size:24px}form.amz{grid-template-columns:1fr 1fr}header .maj{display:none}header .btn,header button{padding:6px 10px}main,header{padding-left:14px;padding-right:14px}.spark{width:70px}td,th{padding:8px 3px}}
body{overflow-x:hidden}td{white-space:nowrap}td:first-child{white-space:normal}
</style></head><body>
<header><h1><i></i>Admin</h1><span class="maj" id="maj"></span><button id="rafraichir">Actualiser</button><a class="btn" href="/pilote">Pilote complet</a></header>
<main>
  <section class="kpis" id="kpis"></section>
  <section class="deux">
    <div class="carte"><h2>Trafic et clics <span>14 derniers jours</span></h2><div id="courbe"></div>
      <div class="legende"><span><i class="l-v"></i>Visites (Belgique)</span><span><i class="l-c"></i>Clics vers les magasins</span><span><i class="l-p"></i>dont payés</span></div></div>
    <div class="carte"><h2>Revenus <span>30 derniers jours</span></h2><div id="revenus"></div>
      <details><summary>Saisir un relevé Amazon</summary>
      <form class="amz" id="amz">
        <label>Magasin<select name="magasin"><option>BE</option><option>FR</option></select></label>
        <label>Du<input type="date" name="debut" required></label><label>Au<input type="date" name="fin" required></label>
        <label>Clics<input type="number" name="clics" min="0" required></label><label>Articles<input type="number" name="articles" min="0" required></label>
        <label>Gains €<input type="number" name="gains" min="0" step="0.01" required></label><button class="plein">Enregistrer</button>
      </form></details></div>
  </section>
  <section class="deux egal">
    <div class="carte"><h2>Google <span id="gscPeriode"></span></h2><div id="google"></div></div>
    <div class="carte"><h2>Magasins cliqués <span>7 jours</span></h2><div id="marchands"></div></div>
  </section>
  <section class="deux egal">
    <div class="carte"><h2>Pages qui font cliquer <span>7 jours</span></h2><div id="pages"></div></div>
    <div class="carte"><h2>D'où viennent les visiteurs <span id="hierJour"></span></h2><div id="sources"></div></div>
  </section>
</main>
<script nonce="${nonce}">
const $ = (s) => document.querySelector(s);
const el = (t, o = {}, ...enfants) => { const e = document.createElement(t); for (const [k, v] of Object.entries(o)) { if (v == null) continue; if (k === "texte") e.textContent = v; else if (k === "classe") e.className = v; else e.setAttribute(k, v); } e.append(...enfants.filter((x) => x != null)); return e; };
const svgEl = (t, o = {}) => { const e = document.createElementNS("http://www.w3.org/2000/svg", t); for (const [k, v] of Object.entries(o)) e.setAttribute(k, v); return e; };
const nb = (n) => n == null ? "–" : Number(n).toLocaleString("fr-BE");
const eur = (n) => n == null ? "–" : Number(n).toLocaleString("fr-BE", { style: "currency", currency: "EUR" });
const jj = (j) => j.slice(8) + "/" + j.slice(5, 7);
const pct = (a, b) => b ? Math.round((a / b) * 100) + " %" : "–";
const evol = (a, b) => b ? (a >= b ? "+" : "") + Math.round(((a - b) / b) * 100) + " %" : "";
const lire = async (chemin) => { const r = await fetch(chemin, { headers: { Accept: "application/json" } }); if (!r.ok) throw new Error("erreur " + r.status); return r.json(); };
const sq = (n = 4) => Array.from({ length: n }, () => el("div", { classe: "sq" }));
const ko = (cible, e) => cible.replaceChildren(el("p", { classe: "erreur", texte: "Lecture impossible : " + e.message }));
const toast = (t) => { const x = el("div", { classe: "toast", texte: t }); document.body.append(x); setTimeout(() => x.remove(), 3500); };
const tableau = (entetes, lignes) => el("table", {}, el("tr", {}, ...entetes.map((h) => el("th", { texte: h }))), ...lignes.map((l) => el("tr", {}, ...l.map((c) => c instanceof Node ? el("td", {}, c) : el("td", { texte: c })))));
const kpi = (titre, valeur, sous, classe) => el("div", { classe: "carte kpi " + (classe ?? "") }, el("small", { texte: titre }), el("b", { texte: valeur }), el("span", { texte: sous }));

function courbe(jours) {
  const d = [...jours].reverse(), L = 640, H = 220, g = 34, b = 24, w = (L - g) / d.length;
  const maxV = Math.max(1, ...d.map((x) => x.belgique ?? x.visites ?? 0)), maxC = Math.max(1, ...d.map((x) => x.clics));
  const s = svgEl("svg", { viewBox: "0 0 " + L + " " + H, role: "img", "aria-label": "Visites et clics par jour" });
  for (let i = 0; i <= 2; i++) { const y = 10 + ((H - b - 10) * i) / 2; s.append(svgEl("line", { x1: g, x2: L, y1: y, y2: y, stroke: "#eee9df" })); const t = svgEl("text", { x: 0, y: y + 4 }); t.textContent = nb(Math.round(maxV * (1 - i / 2))); s.append(t); }
  const y = (v, m) => H - b - ((H - b - 10) * v) / m;
  d.forEach((x, i) => { const v = x.belgique ?? x.visites; if (v != null) { const r = svgEl("rect", { x: g + i * w + w * 0.18, width: w * 0.64, y: y(v, maxV), height: H - b - y(v, maxV), rx: 3, fill: "#d9d4c8" }); const ti = svgEl("title"); ti.textContent = jj(x.jour) + " : " + nb(v) + " visites, " + x.clics + " clics (" + x.payes + " payés)"; r.append(ti); s.append(r); }
    if (i % 2 === d.length % 2) { const t = svgEl("text", { x: g + i * w + w / 2, y: H - 6, "text-anchor": "middle" }); t.textContent = jj(x.jour); s.append(t); } });
  for (const [k, c] of [["clics", "#2f5bd3"], ["payes", "#1f8a4c"]]) {
    s.append(svgEl("polyline", { points: d.map((x, i) => (g + i * w + w / 2) + "," + y(x[k], maxC)).join(" "), fill: "none", stroke: c, "stroke-width": 2.5, "stroke-linejoin": "round", "stroke-linecap": "round" }));
  }
  return s;
}

function spark(jours) {
  const L = 160, H = 36, m = Math.max(1, ...jours.map((x) => x.clics)), w = L / Math.max(1, jours.length - 1);
  const s = svgEl("svg", { viewBox: "0 0 " + L + " " + H, class: "spark" });
  s.append(svgEl("polyline", { points: jours.map((x, i) => i * w + "," + (H - 2 - ((H - 4) * x.clics) / m)).join(" "), fill: "none", stroke: "#2f5bd3", "stroke-width": 2 }));
  return s;
}

async function gsc() {
  for (let i = 0; i < 4; i++) {
    const j = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10);
    try { const r = await fetch("${RAW}" + j + ".gsc.json", { cache: "no-store" }); if (r.ok) return r.json(); } catch {}
  }
  throw new Error("aucun relevé Search Console récent");
}

async function tout() {
  $("#maj").textContent = "Mise à jour…";
  for (const id of ["#revenus", "#google", "#marchands", "#pages", "#sources"]) $(id).replaceChildren(...sq());
  $("#kpis").replaceChildren(...Array.from({ length: 4 }, () => el("div", { classe: "carte kpi" }, ...sq(2))));
  $("#courbe").replaceChildren(...sq(6));
  const [st, aw, dc, am, gs] = await Promise.allSettled([lire("/pilote/stats"), lire("/pilote/awin"), lire("/pilote/daisycon"), lire("/pilote/amazon"), gsc()]);
  const s = st.value, a = aw.value, d = dc.value, z = am.value;

  // Revenus : une ligne par réseau, ce qui manque est dit plutôt que compté à zéro.
  const amazon = ["BE", "FR"].map((m) => z?.releves?.find((r) => r.magasin === m)).filter(Boolean);
  const lignes = [
    { nom: "Awin", sous: "Coolblue, DreamLand, Zooplus…", ventes: a?.ventes, com: a?.commission, note: a?.erreur ?? (a && !a.configure ? "pas de clé" : null) },
    { nom: "bol", sous: "rapport partenaire", ventes: s?.bol?.j30?.ventes, com: s?.bol?.j30?.commission, note: s?.bol?.dernierImport ? null : "aucun import" },
    { nom: "Daisycon", sous: "Lotana…", ventes: d?.ventes?.ventes ?? d?.ventes?.nombre, com: d?.ventes?.commission, note: d?.erreur ?? (d && !d.connecte ? "à connecter" : null) },
    ...amazon.map((r) => ({ nom: "Amazon " + r.magasin, sous: "relevé du " + jj(r.debut) + " au " + jj(r.fin), ventes: r.articles, com: r.gains, clics: r.clics })),
  ];
  if (!amazon.length) lignes.push({ nom: "Amazon", sous: "pas d'API", note: "à saisir" });
  const total = lignes.reduce((t, l) => t + (Number(l.com) || 0), 0), ventes = lignes.reduce((t, l) => t + (Number(l.ventes) || 0), 0);
  $("#revenus").replaceChildren(tableau(["Source", "Ventes", "Commission"], lignes.map((l) => [
    el("span", {}, el("b", { texte: l.nom }), l.note ? el("span", { classe: "pastille att", texte: l.note }) : null, el("div", { classe: "mini", texte: l.sous })),
    nb(l.ventes), eur(l.com)])).appendChild(el("tr", {}, el("td", {}, el("b", { texte: "Total" })), el("td", { texte: nb(ventes) }), el("td", {}, el("b", { texte: eur(total) })))).parentNode);

  if (s) {
    const hier = s.jours[1] ?? {}, avant = s.jours.slice(1, 8), prec = s.jours.slice(8, 14);
    const v7 = avant.reduce((t, x) => t + (x.belgique ?? 0), 0);
    $("#kpis").replaceChildren(
      kpi("Revenus 30 jours", eur(total), nb(ventes) + " ventes, tous réseaux", "argent"),
      kpi("Clics payés aujourd'hui", nb(s.clics.auj.payes), "sur " + nb(s.clics.auj.total) + " clics · hier " + nb(hier.payes)),
      kpi("Clics payés 7 jours", nb(s.clics.j7.payes), pct(s.clics.j7.payes, s.clics.j7.total) + " des " + nb(s.clics.j7.total) + " clics"),
      kpi("Visites hier (Belgique)", nb(hier.belgique), "7 jours : " + nb(v7) + (prec.length ? " · " + evol(v7, prec.reduce((t, x) => t + (x.belgique ?? 0), 0) * 7 / prec.length) : "")));
    $("#courbe").replaceChildren(courbe(s.jours));
    const max = Math.max(1, ...s.clics.marchands.map((x) => x.j7));
    $("#marchands").replaceChildren(tableau(["Magasin", "", "Auj.", "7 j"], s.clics.marchands.filter((x) => x.j7).slice(0, 10).map((x) => {
      const b = el("div", { classe: "barre" }); b.style.width = Math.max(4, (x.j7 / max) * 100) + "%"; if (!x.paye) b.style.background = "#cfc9bd";
      return [el("span", {}, x.marchand, el("span", { classe: "pastille" + (x.paye ? "" : " non"), texte: x.paye ? "payé" : "non payé" })), b, nb(x.auj), nb(x.j7)]; })));
    $("#pages").replaceChildren(tableau(["Page", "Clics"], s.clics.pages.map((x) => [el("span", {}, el("span", { classe: "mini", texte: x.site.replace(".com", "") + " " }), (x.page || "/").slice(0, 60)), nb(x.n)])));
    const so = s.hier?.sources ?? [];
    $("#hierJour").textContent = s.hier ? "hier, " + jj(s.hier.jour) : "";
    $("#sources").replaceChildren(so.length ? tableau(["Source", "Visites"], so.slice(0, 8).map((x) => [String(x.source ?? x.nom ?? x[0] ?? "?"), nb(x.visites ?? x.n ?? x[1])])) : el("p", { classe: "mini", texte: "Pas encore de relevé des sources pour hier." }));
  } else { for (const id of ["#kpis", "#courbe", "#marchands", "#pages", "#sources"]) ko($(id), st.reason); }

  if (gs.value) {
    const p = gs.value.proprietes ?? {}, l = Object.entries(p);
    $("#gscPeriode").textContent = l[0] ? "jusqu'au " + jj(l[0][1].jours.at(-1)?.jour ?? l[0][1].periode[1]) : "";
    $("#google").replaceChildren(tableau(["Site", "7 derniers jours", "Clics 7 j", "Impr. 7 j", "Position"], l.map(([nom, x]) => {
      const j = x.jours.slice(-7), k = x.jours.slice(-14, -7), c = j.reduce((t, y) => t + y.clics, 0), im = j.reduce((t, y) => t + y.impressions, 0);
      const ck = k.reduce((t, y) => t + y.clics, 0), pos = j.filter((y) => y.impressions).reduce((t, y, _, a) => t + y.position / a.length, 0);
      return [nom.replace(".com", ""), spark(x.jours.slice(-14)), el("span", {}, nb(c), ck ? el("div", { classe: "mini", texte: evol(c, ck) }) : null), nb(im), pos ? pos.toFixed(1) : "–"]; })),
      el("p", { classe: "mini", texte: "Search Console a 2 à 3 jours de retard." }));
  } else ko($("#google"), gs.reason);

  $("#maj").textContent = "À jour à " + new Date().toLocaleTimeString("fr-BE", { hour: "2-digit", minute: "2-digit" });
}

$("#rafraichir").addEventListener("click", tout);
$("#amz").addEventListener("submit", async (e) => {
  e.preventDefault(); const f = Object.fromEntries(new FormData(e.target));
  const r = await fetch("/pilote/amazon", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
  if (r.ok) { toast("Relevé Amazon enregistré"); e.target.reset(); tout(); } else toast("Enregistrement impossible (" + r.status + ")");
});
{ const f = $("#amz"), auj = new Date(), d = new Date(auj.getFullYear(), auj.getMonth(), 1); f.fin.value = auj.toISOString().slice(0, 10); f.debut.value = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }
document.addEventListener("visibilitychange", () => { if (!document.hidden) tout(); });
tout();
</script></body></html>`;

export function onRequestGet() {
  const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));
  return new Response(page(nonce), { headers: {
    "Content-Type": "text/html; charset=utf-8",
    "Content-Security-Policy": `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; connect-src 'self' https://raw.githubusercontent.com; img-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
    "X-Frame-Options": "DENY",
  } });
}
