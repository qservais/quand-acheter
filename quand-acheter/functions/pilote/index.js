// Page pilote : tableau de bord privé du propriétaire. Ce que le pilote propose (PR « proposition »), ce qu'il demande
// (tickets « à décider »), les alertes, ses journaux, les chiffres (/pilote/stats), les ventes bol (/pilote/bol)
// et l'usage du site (/pilote/usage : rebond, défilement, carte de chaleur des clics).
// Protégée par _middleware.js. Les données GitHub sont lues par le navigateur (API publique), les décisions partent
// vers /pilote/decision. Tout le texte venu de GitHub est inséré avec textContent, jamais comme HTML.
const REPO = "qservais/quand-acheter";

const CSS = `
:root{color-scheme:light dark;
--bg:#f6f8fb;--surface:#fff;--surface-2:#f8fafc;--line:#e3e8ef;--line-2:#eef2f6;--ink:#0f172a;--ink-2:#334155;--muted:#64748b;
--primary:#1e40af;--primary-ink:#fff;--primary-hover:#1e3a8a;--primary-soft:#eef3ff;--primary-line:#c7d6fb;
--ok:#15803d;--ok-soft:#ecfdf3;--ok-line:#b7e4c7;--warn:#b45309;--warn-soft:#fff8eb;--warn-line:#f6d79b;--bad:#b91c1c;--bad-soft:#fef2f2;--bad-line:#f5c2c2;
--accent:#d97706;--chart-1:#1e40af;--chart-2:#93b4f5;--chart-3:#d97706;
--shadow:0 1px 2px rgba(15,23,42,.05),0 1px 3px rgba(15,23,42,.06);--shadow-lg:0 12px 32px rgba(15,23,42,.18);
--r:12px;--r-sm:8px;--nav:236px;--font:ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;--mono:ui-monospace,"SF Mono",Menlo,Consolas,monospace}
@media (prefers-color-scheme:dark){:root{--bg:#0b1120;--surface:#111a2e;--surface-2:#0f172a;--line:#22304a;--line-2:#1a2540;--ink:#e6ebf3;--ink-2:#c3cddc;--muted:#93a1b8;
--primary:#6d9bff;--primary-ink:#0b1120;--primary-hover:#93b4ff;--primary-soft:#16244a;--primary-line:#2c4380;
--ok:#4ade80;--ok-soft:#0f2a1c;--ok-line:#1f5236;--warn:#fbbf24;--warn-soft:#2a1f0a;--warn-line:#5c4415;--bad:#f87171;--bad-soft:#2d1414;--bad-line:#5f2525;
--chart-1:#6d9bff;--chart-2:#2c4380;--chart-3:#fbbf24;--shadow:none;--shadow-lg:0 12px 32px rgba(0,0,0,.5)}}
*{box-sizing:border-box}[hidden]{display:none!important}html{-webkit-text-size-adjust:100%}
body{margin:0;font:15px/1.55 var(--font);background:var(--bg);color:var(--ink);font-variant-numeric:tabular-nums}
a{color:var(--primary);text-decoration:none}a:hover{text-decoration:underline}
:focus-visible{outline:2px solid var(--primary);outline-offset:2px;border-radius:6px}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
svg.i{width:18px;height:18px;flex:none;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}

/* Structure */
.app{display:grid;grid-template-columns:var(--nav) 1fr;min-height:100vh}
.nav{position:sticky;top:0;height:100vh;display:flex;flex-direction:column;gap:4px;padding:18px 14px;background:var(--surface);border-right:1px solid var(--line)}
.marque{display:flex;align-items:center;gap:10px;padding:4px 8px 18px;font-weight:650;letter-spacing:-.01em}
.logo{width:30px;height:30px;border-radius:9px;display:grid;place-items:center;background:var(--primary);color:var(--primary-ink)}
.logo svg.i{width:17px;height:17px;stroke-width:2.2}
.marque small{display:block;font-weight:500;color:var(--muted);font-size:12px;letter-spacing:0}
.nav a{display:flex;align-items:center;gap:11px;padding:9px 10px;border-radius:var(--r-sm);color:var(--ink-2);font-weight:520;min-height:40px;transition:background .15s,color .15s}
.nav a:hover{background:var(--surface-2);text-decoration:none;color:var(--ink)}
.nav a[aria-current=page]{background:var(--primary-soft);color:var(--primary)}
.nav .badge{margin-left:auto}
.nav .pied{margin-top:auto;padding:12px 10px 4px;border-top:1px solid var(--line-2);font-size:12.5px;color:var(--muted)}
.contenu{min-width:0}
.barre-haut{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:12px;padding:14px 28px;background:color-mix(in srgb,var(--bg) 88%,transparent);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border-bottom:1px solid var(--line-2)}
.barre-haut h1:focus{outline:none}.barre-haut h1{margin:0;font-size:19px;font-weight:650;letter-spacing:-.015em}
.barre-haut .sous{color:var(--muted);font-size:13px}
.barre-haut .droite{margin-left:auto;display:flex;align-items:center;gap:10px}
.etat-pilote{display:inline-flex;align-items:center;gap:7px;font-size:13px;color:var(--muted);padding:5px 10px;border:1px solid var(--line);border-radius:999px;background:var(--surface)}
.point{width:8px;height:8px;border-radius:50%;background:var(--muted)}.point.ok{background:var(--ok)}.point.warn{background:var(--warn)}.point.bad{background:var(--bad)}
main{padding:24px 28px 80px;max-width:1240px}
.vue[hidden]{display:none}

/* Composants */
.grille{display:grid;gap:16px;grid-template-columns:minmax(0,1fr)}.grille>*,.deux>*{min-width:0}
.kpis{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}@media (min-width:1180px){.kpis{grid-template-columns:repeat(4,minmax(0,1fr))}}@media (max-width:480px){.kpis{gap:10px}.kpi{padding:14px}.kpi .val{font-size:24px}}
.carte{background:var(--surface);border:1px solid var(--line);border-radius:var(--r);box-shadow:var(--shadow)}
.carte>.tete{display:flex;align-items:center;gap:10px;padding:14px 18px;border-bottom:1px solid var(--line-2)}
.carte>.tete h2,.carte>.tete h3{margin:0;font-size:15px;font-weight:620}
.carte>.tete .plus{margin-left:auto;font-size:13px}
.carte>.corps{padding:16px 18px}
.kpi{padding:16px 18px;display:flex;flex-direction:column;gap:6px;min-height:118px}
.kpi .lib{display:flex;align-items:center;gap:8px;color:var(--muted);font-size:13px;font-weight:520}
.kpi .val{font-size:28px;font-weight:650;letter-spacing:-.02em;line-height:1.1}
.kpi .det{font-size:13px;color:var(--muted)}
.delta{display:inline-flex;align-items:center;gap:3px;font-size:12.5px;font-weight:600;padding:1px 7px;border-radius:999px}
.delta.haut{color:var(--ok);background:var(--ok-soft)}.delta.bas{color:var(--bad);background:var(--bad-soft)}.delta.egal{color:var(--muted);background:var(--surface-2)}
.deux{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:16px}
.badge{display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:22px;padding:0 7px;border-radius:999px;font-size:12px;font-weight:650;background:var(--primary);color:var(--primary-ink)}
.badge.discret{background:var(--surface-2);color:var(--muted);border:1px solid var(--line)}
.sous-titre{margin:18px 0 0;font-size:17px;font-weight:650;letter-spacing:-.01em}
.pastille{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:600;padding:3px 9px;border-radius:999px;border:1px solid;white-space:nowrap}
.pastille.ok{color:var(--ok);background:var(--ok-soft);border-color:var(--ok-line)}
.pastille.warn{color:var(--warn);background:var(--warn-soft);border-color:var(--warn-line)}
.pastille.bad{color:var(--bad);background:var(--bad-soft);border-color:var(--bad-line)}
.pastille.info{color:var(--primary);background:var(--primary-soft);border-color:var(--primary-line)}
.pastille.neutre{color:var(--muted);background:var(--surface-2);border-color:var(--line)}
.pastille svg.i{width:14px;height:14px}
.bandeau{display:flex;gap:12px;align-items:flex-start;padding:12px 16px;border-radius:var(--r);border:1px solid;font-size:14px}
.bandeau.bad{background:var(--bad-soft);border-color:var(--bad-line);color:var(--ink)}.bandeau.bad>svg{color:var(--bad)}
.bandeau.warn{background:var(--warn-soft);border-color:var(--warn-line)}.bandeau.warn>svg{color:var(--warn)}
.bandeau.info{background:var(--primary-soft);border-color:var(--primary-line)}.bandeau.info>svg{color:var(--primary)}
.bandeau b{display:block}

.btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;font:inherit;font-size:14px;font-weight:600;min-height:40px;padding:8px 15px;border-radius:var(--r-sm);border:1px solid var(--line);background:var(--surface);color:var(--ink);cursor:pointer;transition:background .15s,border-color .15s,transform .1s}
.btn:hover{background:var(--surface-2);border-color:color-mix(in srgb,var(--line) 60%,var(--muted))}
.btn:active{transform:scale(.98)}
.btn.primaire{background:var(--primary);border-color:var(--primary);color:var(--primary-ink)}.btn.primaire:hover{background:var(--primary-hover);border-color:var(--primary-hover)}
.btn.vert{background:var(--ok);border-color:var(--ok);color:#fff}.btn.vert:hover{filter:brightness(.93)}
.btn.danger{color:var(--bad);border-color:var(--bad-line)}.btn.danger:hover{background:var(--bad-soft)}
.btn.rouge{background:var(--bad);border-color:var(--bad);color:#fff}
.btn.fantome{border-color:transparent;background:transparent}.btn.fantome:hover{background:var(--surface-2)}
.btn.petit{min-height:34px;padding:5px 11px;font-size:13px}
.btn:disabled{opacity:.55;cursor:not-allowed;transform:none}
@media (prefers-color-scheme:dark){.btn.vert,.btn.rouge{color:#0b1120}}

/* File de décisions */
.filtres{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px}
.puce{display:inline-flex;align-items:center;gap:8px;font:inherit;font-size:13.5px;font-weight:600;padding:6px 12px;min-height:36px;border-radius:999px;border:1px solid var(--line);background:var(--surface);color:var(--ink-2);cursor:pointer}
.puce[aria-pressed=true]{background:var(--ink);border-color:var(--ink);color:var(--surface)}
.puce .badge{height:20px;min-width:20px;font-size:11.5px}
.puce[aria-pressed=true] .badge{background:var(--surface);color:var(--ink)}
.item{display:grid;grid-template-columns:auto 1fr;gap:4px 14px;padding:16px 18px;border-top:1px solid var(--line-2)}
.item:first-child{border-top:0}
.item .ico{grid-row:span 3;width:36px;height:36px;border-radius:10px;display:grid;place-items:center}
.item .ico.pr{background:var(--primary-soft);color:var(--primary)}.item .ico.q{background:var(--warn-soft);color:var(--warn)}.item .ico.al{background:var(--bad-soft);color:var(--bad)}
.item .t{font-weight:620;font-size:15px;line-height:1.4}
.item .m{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;color:var(--muted);font-size:13px}
.item .m a{display:inline-flex;align-items:center;gap:4px}
.item .m svg.i{width:14px;height:14px}
.item details{margin-top:6px}
.item summary{cursor:pointer;color:var(--primary);font-size:13.5px;font-weight:600;width:max-content;list-style:none;display:inline-flex;align-items:center;gap:5px}
.item summary::-webkit-details-marker{display:none}
.item summary svg.i{width:15px;height:15px;transition:transform .15s}.item details[open] summary svg.i{transform:rotate(90deg)}
.item .actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.item textarea{width:100%;font:inherit;font-size:14px;color:var(--ink);background:var(--surface-2);border:1px solid var(--line);border-radius:var(--r-sm);padding:10px 12px;min-height:92px;margin-top:10px;resize:vertical}
.ecrire textarea{width:100%;font:inherit;font-size:15px;line-height:1.5;color:var(--ink);background:var(--surface-2);border:1px solid var(--line);border-radius:var(--r-sm);padding:12px 14px;min-height:150px;resize:vertical}
.ecrire textarea:focus{outline:2px solid var(--primary);outline-offset:0;border-color:transparent}
.ecrire .bas{display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;margin-top:12px}.ecrire .bas .aide{margin:0;flex:1 1 260px}
.ecrire .exemples{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}.ecrire .exemples button{font:inherit;font-size:13px;padding:5px 11px;border-radius:999px;border:1px dashed var(--line);background:transparent;color:var(--muted);cursor:pointer}.ecrire .exemples button:hover{color:var(--ink);border-color:var(--muted)}
.item textarea:focus{outline:2px solid var(--primary);outline-offset:0;border-color:transparent}
.aide{font-size:12.5px;color:var(--muted);margin-top:4px}
.md{font-size:14px;line-height:1.6;color:var(--ink-2);margin-top:8px;padding:14px 16px;background:var(--surface-2);border:1px solid var(--line-2);border-radius:var(--r-sm);max-height:440px;overflow:auto;overflow-wrap:anywhere}
.md h4{margin:12px 0 4px;font-size:14px;color:var(--ink)}.md h4:first-child{margin-top:0}
.md p{margin:0 0 8px}.md ul,.md ol{margin:0 0 8px;padding-left:20px}.md li{margin:2px 0}
.md code{font-family:var(--mono);font-size:12.5px;background:var(--line-2);padding:1px 5px;border-radius:4px}
.md blockquote{margin:0 0 8px;padding-left:12px;border-left:3px solid var(--line);color:var(--muted)}
.md pre{font-family:var(--mono);font-size:12.5px;white-space:pre-wrap;margin:0 0 8px}
.md.libre{max-height:none;background:none;border:0;padding:0}

/* Tableaux */
.tab{width:100%;border-collapse:collapse;font-size:14px}
.tab th{font-size:12px;font-weight:650;text-transform:uppercase;letter-spacing:.04em;color:var(--muted);text-align:left;padding:10px 18px;border-bottom:1px solid var(--line);background:var(--surface-2);white-space:nowrap}
.tab td{padding:11px 18px;border-bottom:1px solid var(--line-2);vertical-align:middle}
.tab tr:last-child td{border-bottom:0}
.tab tbody tr:hover td{background:var(--surface-2)}
.tab .n{text-align:right;white-space:nowrap}
.tab .faible{color:var(--muted)}
.defile{overflow-x:auto}
.jauge{display:flex;align-items:center;gap:10px;min-width:140px}
.jauge span{flex:none;height:8px;border-radius:4px;background:var(--chart-1)}
.jauge span.gris{background:var(--chart-2)}
.coupe{max-width:420px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:block}

/* Graphiques */
.graph{width:100%;height:auto;display:block}
.graph text{fill:var(--muted);font-size:11px;font-family:var(--font)}
.graph .axe{stroke:var(--line);stroke-width:1}
.legende{display:flex;flex-wrap:wrap;gap:14px;font-size:12.5px;color:var(--muted);margin-top:8px}
.legende i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px;vertical-align:-1px}

/* États */
.vide{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;padding:36px 18px;color:var(--muted)}
.vide .rond{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:var(--ok-soft);color:var(--ok);margin-bottom:4px}
.vide b{color:var(--ink);font-weight:620}
.squelette{border-radius:8px;background:linear-gradient(90deg,var(--line-2),var(--surface-2),var(--line-2));background-size:200% 100%;animation:sq 1.3s ease-in-out infinite}
@keyframes sq{from{background-position:200% 0}to{background-position:-200% 0}}
.erreur{color:var(--bad);font-size:14px;padding:16px 18px}
.rien{color:var(--muted);font-size:14px;padding:16px 18px;margin:0}.faible{color:var(--muted)}.espace{margin-top:16px}
.lien-item{color:inherit}.lien-item:hover{background:var(--surface-2);text-decoration:none}
.kpi svg.spark{display:block;width:100%;height:30px;margin-top:auto}

/* Dépôt de fichier */
.depot{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;padding:26px 18px;border:1.5px dashed var(--primary-line);border-radius:var(--r);background:var(--primary-soft);cursor:pointer;transition:border-color .15s,background .15s}
.depot:hover,.depot.survol{border-color:var(--primary)}
.depot .rond{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:var(--surface);color:var(--primary);box-shadow:var(--shadow)}
.depot b{font-size:15px}.depot span{font-size:13px;color:var(--muted)}
.depot input{position:absolute;opacity:0;width:1px;height:1px}

/* Boîte de dialogue et notifications */
dialog{border:0;padding:0;border-radius:16px;background:var(--surface);color:var(--ink);box-shadow:var(--shadow-lg);width:min(440px,calc(100vw - 32px))}
dialog::backdrop{background:rgba(15,23,42,.45);backdrop-filter:blur(2px)}
dialog .d-corps{padding:22px 22px 8px}dialog h2{margin:0 0 6px;font-size:17px}dialog p{margin:0;color:var(--muted);font-size:14px}
dialog .d-pied{display:flex;justify-content:flex-end;gap:8px;padding:16px 22px 20px}
.toasts{position:fixed;right:20px;bottom:20px;z-index:50;display:flex;flex-direction:column;gap:8px;max-width:min(380px,calc(100vw - 40px))}
.toast{display:flex;gap:10px;align-items:flex-start;padding:12px 14px;border-radius:12px;background:var(--ink);color:var(--surface);box-shadow:var(--shadow-lg);font-size:14px;animation:entre .2s ease-out}
.toast.bad{background:var(--bad);color:#fff}
@keyframes entre{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.tourne{animation:tourne 1s linear infinite}@keyframes tourne{to{transform:rotate(360deg)}}

/* Écrans étroits : barre d'onglets en bas */
@media (max-width:1000px){.deux{grid-template-columns:1fr}}
@media (max-width:820px){
  .app{grid-template-columns:1fr}
  .nav{position:fixed;inset:auto 0 0 0;height:auto;flex-direction:row;justify-content:space-around;padding:6px 6px calc(6px + env(safe-area-inset-bottom));border-right:0;border-top:1px solid var(--line);z-index:20;gap:0}
  .nav .marque,.nav .pied{display:none}
  .nav{overflow-x:auto;justify-content:flex-start}
  .nav a{flex-direction:column;gap:3px;font-size:11px;padding:6px 4px;min-width:60px;flex:1 0 60px;min-height:48px;position:relative}
  .nav .badge{position:absolute;top:2px;left:calc(50% + 6px);margin:0;height:18px;min-width:18px;font-size:10.5px;padding:0 5px}
  .barre-haut{padding:12px 16px}.barre-haut .sous{display:none}
  main{padding:16px 16px 110px}
  .toasts{bottom:86px}
  .tab th,.tab td{padding-left:12px;padding-right:12px}
  .item{padding:14px}
}
/* Usage : carte de chaleur posée sur la vraie page */
.reglages{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;margin-bottom:14px}.reglages .filtres{margin:0}
.champ{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--muted);font-weight:520;min-width:0;flex:0 1 460px}
.champ select{flex:1;min-width:0;font:inherit;font-size:14px;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:var(--r-sm);min-height:36px;padding:4px 10px}
.chaleur{position:relative;min-height:240px;max-height:min(760px,75vh);overflow:auto;border:1px solid var(--line);border-radius:var(--r-sm);background:var(--surface-2)}
.chaleur .boite{position:relative;margin:0 auto;overflow:hidden}
.chaleur .cadre{position:absolute;top:0;left:0;transform-origin:0 0}
.chaleur iframe{display:block;border:0;background:#fff;pointer-events:none}
.chaleur canvas{position:absolute;top:0;left:0;pointer-events:none}
.chaleur .attente{position:absolute;inset:0;display:grid;place-items:center;color:var(--muted);font-size:14px;background:color-mix(in srgb,var(--surface) 75%,transparent)}
.degrade{display:inline-block;width:110px;height:10px;border-radius:5px;background:linear-gradient(90deg,#2563eb,#22c55e,#facc15,#ef4444);vertical-align:-1px;margin:0 6px}
.cible{font-family:var(--mono);font-size:12.5px;background:var(--line-2);padding:1px 6px;border-radius:4px;overflow-wrap:anywhere}
.tab .btn.petit{min-height:30px;padding:3px 9px}
@media (max-width:820px){.nav a{min-width:54px}}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
`;

const page = (nonce) => `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow"><meta name="theme-color" content="#1e40af"><title>Pilote · QuandAcheter</title>
<style nonce="${nonce}">${CSS}</style></head><body>
<div class="app">
  <nav class="nav" aria-label="Sections">
    <div class="marque"><span class="logo" data-i="pilote"></span><span>Pilote<small>QuandAcheter</small></span></div>
    <a href="#apercu" data-vue="apercu"><span data-i="accueil"></span>Aperçu</a>
    <a href="#decider" data-vue="decider"><span data-i="boite"></span>À décider<span class="badge" id="nb-nav" hidden></span></a>
    <a href="#ecrire" data-vue="ecrire"><span data-i="message"></span>Écrire au pilote</a>
    <a href="#chiffres" data-vue="chiffres"><span data-i="graph"></span>Chiffres</a>
    <a href="#usage" data-vue="usage"><span data-i="cible"></span>Usage</a>
    <a href="#recherche" data-vue="recherche"><span data-i="loupe"></span>Recherche</a>
    <a href="#ventes" data-vue="ventes"><span data-i="panier"></span>Ventes</a>
    <a href="#journal" data-vue="journal"><span data-i="livre"></span>Journal</a>
    <div class="pied">Dépôt public : vos réponses écrites sont visibles sur GitHub. Les montants restent ici.</div>
  </nav>
  <div class="contenu">
    <header class="barre-haut">
      <div><h1 id="titre" tabindex="-1">Aperçu</h1><div class="sous" id="sous"></div></div>
      <div class="droite">
        <span class="etat-pilote" id="etat-pilote"><span class="point"></span><span>Pilote…</span></span>
        <a class="btn petit" id="vers-ecrire" href="#ecrire"><span data-i="message"></span>Écrire</a>
        <button class="btn petit fantome" id="actualiser" type="button" aria-label="Actualiser"><span data-i="actualiser"></span><span class="sr">Actualiser</span></button>
      </div>
    </header>
    <main>
      <section class="vue grille" data-vue="apercu" aria-labelledby="titre">
        <div id="ap-alertes"></div>
        <div class="kpis" id="ap-kpis"></div>
        <div class="deux">
          <div class="carte"><div class="tete"><h2>Clics vers les marchands · 14 jours</h2><a class="plus" href="#chiffres">Détails</a></div><div class="corps" id="ap-graph"></div></div>
          <div class="carte"><div class="tete"><h2>À décider</h2><span class="badge discret" id="ap-nb">0</span><a class="plus" href="#decider">Tout voir</a></div><div id="ap-file"></div></div>
        </div>
        <div class="carte"><div class="tete"><h2>Dernier passage du pilote</h2><a class="plus" href="#journal">Journal complet</a></div><div class="corps" id="ap-journal"></div></div>
      </section>

      <section class="vue" data-vue="decider" hidden>
        <div class="filtres" id="filtres" role="group" aria-label="Filtrer"></div>
        <div class="carte" id="file"></div>
        <div class="carte espace"><div class="tete"><h2>Vos décisions récentes</h2></div><div id="historique"></div></div>
      </section>

      <section class="vue grille" data-vue="ecrire" hidden>
        <div class="carte ecrire"><div class="tete"><h2>Nouveau message</h2></div><div class="corps">
          <p class="aide">Vous avez vu quelque chose (un marchand, un bug, une idée) ? Écrivez-le comme à quelqu'un. Le message devient un ticket « demande » dans l'heure ; le pilote le traite à son prochain passage (vers 9 h 30) et répond dans le ticket. S'il faut créer un compte, accepter des conditions ou payer, il vous dira exactement quoi faire.</p>
          <div class="exemples" id="ec-exemples" role="group" aria-label="Exemples"></div>
          <textarea id="ec-texte" maxlength="3000" aria-label="Votre message au pilote" placeholder="Par exemple : ajouter krefel.be via Sovrn, c'est possible ?"></textarea>
          <div class="bas"><p class="aide">Dépôt public : le message sera visible sur GitHub. Ni mot de passe, ni montant, ni donnée personnelle.</p><span class="faible" id="ec-compte">0 / 3000</span><button class="btn primaire" id="ec-envoyer" type="button"><span data-i="message"></span>Envoyer au pilote</button></div>
        </div></div>
        <div class="carte"><div class="tete"><h2>Vos messages</h2></div><div id="ec-liste"></div></div>
      </section>

      <section class="vue grille" data-vue="chiffres" hidden>
        <div class="kpis" id="ch-kpis"></div>
        <div class="deux">
          <div class="carte"><div class="tete"><h2>Visites par jour</h2></div><div class="corps" id="ch-visites"></div></div>
          <div class="carte"><div class="tete"><h2>Clics par jour</h2></div><div class="corps" id="ch-clics"></div></div>
        </div>
        <div class="deux">
          <div class="carte"><div class="tete"><h2>Visites par site · 14 jours</h2></div><div class="corps" id="ch-sites"></div></div>
          <div class="carte"><div class="tete"><h2>Abonnés</h2><span class="plus faible" id="ch-abo-maj"></span></div><div class="corps" id="ch-abo"></div></div>
        </div>
        <div class="carte"><div class="tete"><h2>Clics par marchand</h2><span class="plus faible" id="ch-maj"></span></div><div class="defile" id="ch-marchands"></div></div>
        <div class="deux">
          <div class="carte"><div class="tete"><h2>Pages qui font cliquer · 7 jours</h2></div><div class="defile" id="ch-pages"></div></div>
          <div class="carte"><div class="tete"><h2 id="ch-sources-t">Sources des visiteurs belges</h2></div><div class="defile" id="ch-sources"></div></div>
        </div>
        <div class="carte"><div class="tete"><h2>Espaces publicitaires · 30 jours</h2><span class="plus faible">pub-page-format, bannières, cases de grille</span></div><div class="defile" id="ch-espaces"></div></div>
        <div class="carte"><div class="tete"><h2>Sections suivies · 7 jours</h2><span class="plus faible">cartes à collectionner, coffrets cadeaux · pages les plus vues hier</span></div><div class="defile" id="ch-sections"></div></div>
        <div class="carte"><div class="tete"><h2>Jour par jour</h2></div><div class="defile" id="ch-jours"></div></div>
        <h2 class="sous-titre">Retour des visiteurs</h2>
        <div class="kpis" id="ch-retour-kpis"></div>
        <div class="carte"><div class="tete"><h2>Alertes et notifications</h2><span class="plus faible" id="ch-fidelite-t"></span></div><div class="defile" id="ch-fidelite"></div></div>
        <div class="carte"><div class="tete"><h2>Lettre du jeudi : encart d'inscription</h2><span class="plus faible">une fois par visite au plus, après un vrai intérêt</span></div><div class="defile" id="ch-encart"></div></div>
        <div class="carte"><div class="tete"><h2>Entrées sur le site par provenance</h2><span class="plus faible">entrées · part engagée</span></div><div class="defile" id="ch-entrees"></div></div>
        <p class="aide"><b>Demande d'alerte</b> : adresse envoyée depuis le site ; l'inscription n'est faite qu'après confirmation par e-mail, chez Brevo. <b>Encart</b> : invitation à la lettre en bas de l'écran, jamais à l'arrivée (2e page de la visite, moitié de la page lue ou 40 s sur une fiche) ; masquée 30 jours après une fermeture, 90 jours après la deuxième, et pour de bon après une inscription. Affichages et fermetures ne sont pas comptés pour qui refuse le suivi (Do Not Track) ; les demandes, elles, sont comptées par le serveur. <b>Demande de lettre</b> : adresse envoyée, avant la confirmation par e-mail chez Brevo. <b>Abonnement mort</b> : refusé par le service de notifications du navigateur, donc supprimé. <b>Provenance</b> : chaque entrée sur le site compte une seule fois, dans cet ordre : lien d'un e-mail ou d'une notification, sinon mode application (site installé), sinon directe (sans site d'origine : favori, adresse tapée, lien ouvert depuis une application). Les entrées venues d'un moteur de recherche ou d'un autre site n'y sont pas. <b>Engagée</b> : au moins un clic ou 10 secondes d'activité. Entrées gardées 90 jours : « depuis le début » s'arrête là.</p>
        <h2 class="sous-titre" id="ch-macro-t">Depuis le début</h2>
        <div class="kpis" id="ch-macro-kpis"></div>
        <div class="carte"><div class="tete"><h2>Clics par annonceur</h2><span class="plus faible">réseau et statut de partenariat</span></div><div class="defile" id="ch-annonceurs"></div></div>
        <div class="carte"><div class="tete"><h2>Mois par mois</h2></div><div class="defile" id="ch-mois"></div></div>
      </section>

      <section class="vue grille" data-vue="usage" hidden>
        <div class="filtres" id="us-periode" role="group" aria-label="Période"></div>
        <div class="kpis" id="us-kpis"></div>
        <div class="carte"><div class="tete"><h2>Carte de chaleur des clics</h2><span class="plus faible" id="us-info"></span></div><div class="corps">
          <div class="reglages">
            <label class="champ"><span>Page</span><select id="us-choix"></select></label>
            <div class="filtres" id="us-app" role="group" aria-label="Appareil"></div>
            <div class="filtres" id="us-type" role="group" aria-label="Clics montrés"></div>
          </div>
          <div class="chaleur" id="us-chaleur"></div>
          <p class="aide">Peu de clics<span class="degrade" aria-hidden="true"></span>beaucoup. Les lignes pointillées disent quelle part des visites a défilé jusque-là. La page est la vraie page du site, affichée à la largeur de l'appareil choisi ; pour un modèle, c'est sa page la plus vue, avec les clics de toutes les pages du modèle.</p>
        </div></div>
        <div class="deux">
          <div class="carte"><div class="tete"><h2>Pages au plus fort rebond</h2></div><div class="defile" id="us-pages"></div></div>
          <div class="carte"><div class="tete"><h2>Par modèle de page</h2></div><div class="defile" id="us-modeles"></div></div>
        </div>
        <div class="deux">
          <div class="carte"><div class="tete"><h2>Zones les plus cliquées</h2></div><div class="defile" id="us-zones"></div></div>
          <div class="carte"><div class="tete"><h2>Jamais cliqués</h2></div><div class="defile" id="us-jamais"></div></div>
        </div>
        <div class="carte"><div class="tete"><h2>Clics morts et rageurs</h2></div><div class="defile" id="us-frustrations"></div></div>
        <p class="aide">Mesure anonyme, sans cookie ni stockage sur l'appareil, sur les deux sites ; « Ne pas pister » et GPC sont respectés. <b>Rebond</b> : une visite arrivée d'ailleurs qui repart sans cliquer et avec moins de 10 secondes d'activité. <b>Clic mort</b> : sur un élément qui ne réagit pas. <b>Clic rageur</b> : trois clics en une seconde au même endroit. <b>Jamais cliqués</b> : éléments cliquables affichés (relevés sur une visite sur cinq) sans aucun clic sur la période. Les éléments s'appellent par leur repère dans le code (z:liste, #id, balise.classe). Données gardées 90 jours.</p>
      </section>

      <section class="vue grille" data-vue="recherche" hidden>
        <div class="filtres" id="re-site" role="group" aria-label="Site"></div>
        <div id="re-etat"></div>
        <div class="kpis" id="re-kpis"></div>
        <div id="re-corps" class="grille">
        <div class="deux">
          <div class="carte"><div class="tete"><h2>Clics depuis Google par jour</h2><span class="plus faible" id="re-maj"></span></div><div class="corps" id="re-clics"></div></div>
          <div class="carte"><div class="tete"><h2>Impressions par jour</h2></div><div class="corps" id="re-impressions"></div></div>
        </div>
        <div class="deux">
          <div class="carte"><div class="tete"><h2>Presque en première page</h2><span class="plus faible">position 4 à 20, à pousser</span></div><div class="defile" id="re-presque"></div></div>
          <div class="carte"><div class="tete"><h2>Bien placées, peu cliquées</h2><span class="plus faible">top 5, taux de clic sous 3 %</span></div><div class="defile" id="re-peu"></div></div>
        </div>
        <div class="carte"><div class="tete"><h2>Requêtes</h2><span class="plus faible">les 100 qui font le plus cliquer</span></div><div class="defile" id="re-requetes"></div></div>
        <div class="deux">
          <div class="carte"><div class="tete"><h2>Pages</h2></div><div class="defile" id="re-pages"></div></div>
          <div class="carte"><div class="tete"><h2>Pages en baisse</h2></div><div class="defile" id="re-baisse"></div></div>
        </div>
        <div class="carte"><div class="tete"><h2>Nouvelles requêtes</h2><span class="plus faible">absentes des 28 jours d'avant</span></div><div class="defile" id="re-nouvelles"></div></div>
        <div class="deux">
          <div class="carte"><div class="tete"><h2>Pays</h2></div><div class="defile" id="re-pays"></div></div>
          <div class="carte"><div class="tete"><h2>Appareils</h2></div><div class="defile" id="re-appareils"></div></div>
        </div>
        <p class="aide">Chiffres de Google Search Console, relevés chaque matin à 7 h 05 par Francky (le serveur), sur les 28 derniers jours disponibles (Google a environ 3 jours de retard), comparés aux 28 jours d'avant. <b>Impression</b> : le site est apparu dans une page de résultats. <b>Position</b> : place moyenne du site dans les résultats (1 = premier) ; ▲ = mieux placé qu'avant. <b>Page</b> : celle que Google montre le plus pour la requête. Google masque les requêtes trop rares. Le pilote lit les mêmes chiffres chaque matin et s'en sert pour choisir ses améliorations de référencement.</p>
        </div>
      </section>

      <section class="vue grille" data-vue="ventes" hidden>
        <div class="kpis" id="ve-kpis"></div>
        <div class="carte"><div class="tete"><h2>Ventes bol</h2><span class="plus faible" id="ve-import"></span></div><div class="corps">
          <p class="aide" id="ve-synchro">Les commandes bol sont lues automatiquement deux fois par jour par l'API de rapports de bol.</p>
          <details><summary>Secours : déposer le rapport à la main</summary>
          <label class="depot" id="depot"><input type="file" id="fichier" accept=".xlsx,.csv"><span class="rond" data-i="televerser"></span>
            <b>Déposez le rapport de commandes bol</b><span>Fichier .xlsx exporté depuis l'espace partenaire bol (rapportage des commandes). Glissez-le ici ou cliquez.</span></label>
          <p class="aide">Seulement si la lecture automatique échoue. Les commandes déjà connues sont mises à jour (statut, validation), rien n'est compté deux fois. Les montants restent dans la base privée du site, jamais sur GitHub.</p></details>
        </div></div>
        <div class="carte"><div class="tete"><h2>Commandes bol · 90 jours</h2></div><div class="defile" id="ve-liste"></div></div>
        <div class="carte"><div class="tete"><h2>Tous les réseaux · 30 jours</h2></div><div class="corps" id="ve-total"></div></div>
        <div class="carte"><div class="tete"><h2>Awin · 30 jours</h2><span class="plus faible" id="ve-awin-maj"></span></div><div class="corps" id="ve-awin"></div></div>
        <div class="carte"><div class="tete"><h2>Amazon Partenaires</h2></div><div class="corps" id="ve-amazon"></div></div>
        <div class="carte"><div class="tete"><h2>Daisycon · 30 jours</h2><span class="plus faible" id="ve-daisycon-maj"></span></div><div class="corps" id="ve-daisycon"></div></div>
      </section>

      <section class="vue grille" data-vue="journal" hidden><div id="jo-liste" class="grille"></div></section>
    </main>
  </div>
</div>
<dialog id="dialogue"><form method="dialog"><div class="d-corps"><h2 id="d-titre"></h2><p id="d-texte"></p></div>
  <div class="d-pied"><button class="btn" value="non" type="submit">Annuler</button><button class="btn primaire" id="d-ok" value="oui" type="submit">Confirmer</button></div></form></dialog>
<div class="toasts" id="toasts" role="status" aria-live="polite"></div>
<script nonce="${nonce}">
"use strict";
const REPO = ${JSON.stringify(REPO)}, API = "https://api.github.com/repos/" + REPO, ORIG = location.origin;

/* ---------- Outils ---------- */
const $ = (s, r = document) => r.querySelector(s);
const ICONES = {
  pilote: '<path d="M12 2 4 20l8-4 8 4z"/>',
  accueil: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  boite: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  graph: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 6-6"/>',
  loupe: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
  panier: '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2.5 3h2.6l2.4 12.2a1.6 1.6 0 0 0 1.6 1.3h8.7a1.6 1.6 0 0 0 1.6-1.2L21 8H6"/>',
  livre: '<path d="M4 19.5V5a2 2 0 0 1 2-2h14v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M8 7h8M8 11h6"/>',
  actualiser: '<path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/><path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/>',
  pr: '<circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M6 8.5v7M18 15.5V9a3 3 0 0 0-3-3h-4"/><path d="m13 3.5-2.5 2.5L13 8.5"/>',
  question: '<circle cx="12" cy="12" r="9.5"/><path d="M9.2 9.2a3 3 0 0 1 5.7 1c0 2-3 2.8-3 2.8"/><path d="M12 17h.01"/>',
  alerte: '<path d="M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
  ok: '<path d="M20 6 9 17l-5-5"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>',
  message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  externe: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  chevron: '<path d="m9 18 6-6-6-6"/>', horloge: '<circle cx="12" cy="12" r="9.5"/><path d="M12 7v5l3 2"/>',
  televerser: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
  clic: '<path d="m9 9 5 12 1.8-5.2L21 14z"/><path d="M7.2 2.2 8 5.1M5.1 8l-2.9-.8M14 4.1 12 6M6 12l-1.9 2"/>',
  oeil: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  cible: '<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="1.5"/>',
  euro: '<path d="M4 10h12M4 14h9"/><path d="M19 6a7.7 7.7 0 0 0-5.2-2A7.9 7.9 0 0 0 6 12c0 4.4 3.5 8 7.8 8 2 0 3.8-.8 5.2-2"/>',
};
const ico = (n) => { const s = document.createElement("span"); s.innerHTML = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + (ICONES[n] ?? "") + "</svg>"; return s.firstChild; };
document.querySelectorAll("[data-i]").forEach((e) => { e.append(ico(e.dataset.i)); e.removeAttribute("data-i"); });
const el = (tag, attrs = {}, ...enfants) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs ?? {})) { if (v == null || v === false) continue; if (k === "texte") e.textContent = v; else if (k === "classe") e.className = v; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? "" : v); } for (const c of enfants.flat()) if (c != null && c !== false) e.append(c); return e; };
const lien = (href, texte, ext = true) => el("a", { href, target: ext ? "_blank" : null, rel: ext ? "noopener noreferrer" : null }, texte, ext ? ico("externe") : null);
const nb = (n) => n == null ? "–" : Number(n).toLocaleString("fr-BE");
const eur = (n) => n == null ? "–" : Number(n).toLocaleString("fr-BE", { style: "currency", currency: "EUR" });
const jj = (j) => j.slice(8) + "/" + j.slice(5, 7);
const date = (d) => new Date(d).toLocaleString("fr-BE", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const ilya = (d) => { const m = Math.round((Date.now() - new Date(d)) / 6e4); if (m < 1) return "à l'instant"; if (m < 60) return "il y a " + m + " min"; const h = Math.round(m / 60); if (h < 36) return "il y a " + h + " h"; return "il y a " + Math.round(h / 24) + " j"; };
const squelette = (h = 120, n = 1) => Array.from({ length: n }, () => { const s = el("div", { classe: "squelette" }); s.style.height = h + "px"; s.style.margin = "4px 0"; return s; });
const vide = (titre, texte) => el("div", { classe: "vide" }, el("span", { classe: "rond" }, ico("ok")), el("b", { texte: titre }), texte ? el("span", { texte }) : null);
const erreur = (cible, e) => cible.replaceChildren(el("p", { classe: "erreur", texte: "Lecture impossible : " + e.message }));
const toast = (texte, mauvais) => { const t = el("div", { classe: "toast" + (mauvais ? " bad" : "") }, ico(mauvais ? "alerte" : "ok"), el("span", { texte })); $("#toasts").append(t); setTimeout(() => t.remove(), mauvais ? 7000 : 4000); };
const gh = async (chemin, accept) => { const r = await fetch(API + chemin, { headers: { Accept: accept ?? "application/vnd.github+json" } }); if (!r.ok) throw new Error("GitHub " + r.status + (r.status === 403 ? " (trop de lectures, réessayez dans une heure)" : "")); return accept ? r.text() : r.json(); };
const local = async (chemin, options) => { const r = await fetch(ORIG + chemin, options); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.erreur ?? "erreur " + r.status); return j; };
const tableau = (tetes, lignes, vide_) => lignes.length ? el("table", { classe: "tab" },
  el("thead", {}, el("tr", {}, tetes.map(([t, c]) => el("th", { classe: c, scope: "col", texte: t })))),
  el("tbody", {}, lignes.map((l) => el("tr", {}, l.map((x, i) => el("td", { classe: tetes[i][1] }, x instanceof Node ? x : String(x ?? ""))))))) : el("p", { classe: "rien", texte: vide_ ?? "Rien pour l'instant." });

function confirmer(titre, texte, libelle, danger) {
  const d = $("#dialogue"); $("#d-titre").textContent = titre; $("#d-texte").textContent = texte;
  const b = $("#d-ok"); b.textContent = libelle; b.className = "btn " + (danger ? "rouge" : "vert");
  return new Promise((ok) => { d.addEventListener("close", () => ok(d.returnValue === "oui"), { once: true }); d.returnValue = ""; d.showModal(); });
}

/* Petit rendu Markdown sûr (DOM uniquement) pour les journaux et descriptions. */
function enLigne(t) {
  const out = []; const re = /(\\*\\*[^*]+\\*\\*|\`[^\`]+\`|\\[[^\\]]+\\]\\(https:\\/\\/[^)\\s]+\\)|https:\\/\\/[^\\s)]+|#\\d{1,6}\\b)/g; let i = 0, m;
  while ((m = re.exec(t))) {
    if (m.index > i) out.push(t.slice(i, m.index)); const s = m[0];
    if (s.startsWith("**")) out.push(el("strong", { texte: s.slice(2, -2) }));
    else if (s.startsWith("\`")) out.push(el("code", { texte: s.slice(1, -1) }));
    else if (s.startsWith("[")) { const k = s.indexOf("]("); out.push(el("a", { href: s.slice(k + 2, -1), target: "_blank", rel: "noopener noreferrer", texte: s.slice(1, k) })); }
    else if (s.startsWith("#")) out.push(el("a", { href: "https://github.com/" + REPO + "/issues/" + s.slice(1), target: "_blank", rel: "noopener noreferrer", texte: s }));
    else out.push(el("a", { href: s, target: "_blank", rel: "noopener noreferrer", texte: s.length > 60 ? s.slice(0, 57) + "…" : s }));
    i = m.index + s.length;
  }
  if (i < t.length) out.push(t.slice(i)); return out;
}
function markdown(src, libre) {
  const racine = el("div", { classe: "md" + (libre ? " libre" : "") }); let liste = null, para = null, code = null;
  const fin = () => { liste = null; para = null; };
  for (const brut of String(src ?? "").replace(/\\r/g, "").split("\\n")) {
    if (brut.trim().startsWith("\`\`\`")) { if (code) { code = null; } else { fin(); code = el("pre"); racine.append(code); } continue; }
    if (code) { code.append(brut + "\\n"); continue; }
    const l = brut.trimEnd(), t = l.trim(); let m;
    if (!t) { fin(); continue; }
    if ((m = t.match(/^#{1,6}\\s+(.*)/))) { fin(); racine.append(el("h4", {}, enLigne(m[1]))); continue; }
    if ((m = t.match(/^([-*+]|\\d+[.)])\\s+(.*)/))) { const ord = /\\d/.test(m[1][0]); if (!liste || (liste.tagName === "OL") !== ord) { para = null; liste = el(ord ? "ol" : "ul"); racine.append(liste); } liste.append(el("li", {}, enLigne(m[2]))); continue; }
    if (t.startsWith(">")) { fin(); racine.append(el("blockquote", {}, enLigne(t.replace(/^>\\s?/, "")))); continue; }
    if (t.startsWith("|")) { fin(); racine.append(el("pre", { texte: t })); continue; }
    if (/^(-{3,}|\\*{3,})$/.test(t)) { fin(); continue; }
    if (liste && /^\\s{2,}/.test(l)) { liste.lastChild.append(" ", ...enLigne(t)); continue; }
    liste = null; if (!para) { para = el("p"); racine.append(para); } else para.append(el("br")); para.append(...enLigne(t));
  }
  return racine;
}

/* Graphique en barres (SVG), avec une infobulle par barre et un texte de remplacement. */
function barres(jours, series, { hauteur = 220, largeur = 640 } = {}) {
  if (!jours.length) return el("p", { classe: "rien", texte: "Pas encore de données." });
  const NS = "http://www.w3.org/2000/svg", L = Math.max(280, largeur), H = hauteur, g = 34, b = 22, h = 10, n = jours.length;
  const max = Math.max(1, ...jours.map((j) => series.reduce((s, x) => s + (x.cle(j) ?? 0), 0)));
  const pas = Math.pow(10, Math.floor(Math.log10(max))), haut = Math.ceil(max / pas) * pas;
  const svg = document.createElementNS(NS, "svg"); svg.setAttribute("viewBox", "0 0 " + L + " " + H); svg.setAttribute("class", "graph"); svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", series.map((s) => s.nom).join(", ") + " sur " + n + " jours, maximum " + max + ".");
  const s = (tag, a, txt) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); if (txt != null) e.textContent = txt; svg.append(e); return e; };
  for (let k = 0; k <= 4; k++) { const y = H - b - (H - b - h) * k / 4; s("line", { x1: g, x2: L, y1: y, y2: y, class: "axe", "stroke-dasharray": k ? "3 4" : "" }); s("text", { x: g - 8, y: y + 4, "text-anchor": "end" }, nb(Math.round(haut * k / 4))); }
  const larg = (L - g) / n, bl = Math.min(28, larg * .62);
  jours.forEach((j, i) => {
    let y0 = H - b; const x = g + i * larg + (larg - bl) / 2;
    series.forEach((se) => { const v = se.cle(j) ?? 0; if (!v) return; const hh = (H - b - h) * v / haut; y0 -= hh;
      const r = s("rect", { x, y: y0, width: bl, height: Math.max(1, hh), rx: 3, fill: se.couleur }); const t = document.createElementNS(NS, "title"); t.textContent = jj(j.jour) + " · " + se.nom + " : " + nb(v); r.append(t); });
    if (larg > 34 || i % 2 === (n - 1) % 2) s("text", { x: x + bl / 2, y: H - 6, "text-anchor": "middle" }, jj(j.jour));
  });
  const legende = el("div", { classe: "legende" }, series.map((se) => { const i_ = el("i"); i_.style.background = se.couleur; return el("span", {}, i_, se.nom); }));
  return el("div", {}, svg, legende);
}
function sparkline(valeurs) {
  const NS = "http://www.w3.org/2000/svg", L = 120, H = 30, max = Math.max(1, ...valeurs), n = valeurs.length;
  const svg = document.createElementNS(NS, "svg"); svg.setAttribute("viewBox", "0 0 " + L + " " + H); svg.setAttribute("class", "spark"); svg.setAttribute("aria-hidden", "true"); svg.setAttribute("preserveAspectRatio", "none");
  const pts = valeurs.map((v, i) => [i * L / Math.max(1, n - 1), H - 3 - (H - 6) * v / max]);
  const p = document.createElementNS(NS, "path"); p.setAttribute("d", "M" + pts.map((q) => q.join(",")).join(" L")); p.setAttribute("fill", "none"); p.setAttribute("stroke", "var(--chart-1)"); p.setAttribute("stroke-width", "2"); p.setAttribute("vector-effect", "non-scaling-stroke");
  const a = document.createElementNS(NS, "path"); a.setAttribute("d", "M0," + H + " L" + pts.map((q) => q.join(",")).join(" L") + " L" + L + "," + H + "Z"); a.setAttribute("fill", "var(--primary-soft)");
  svg.append(a, p); return svg;
}
const delta = (a, b) => { if (!b) return null; const p = Math.round((a - b) / b * 100); return el("span", { classe: "delta " + (p > 0 ? "haut" : p < 0 ? "bas" : "egal"), title: "par rapport aux 7 jours précédents" }, (p > 0 ? "+" : "") + p + " %"); };
const kpi = (icone, lib, val, det, extra) => el("div", { classe: "carte kpi" }, el("div", { classe: "lib" }, ico(icone), lib), el("div", { classe: "val" }, val), det ? el("div", { classe: "det" }, det) : null, extra ?? null);
const jauge = (v, max, gris) => { const s = el("span", { classe: gris ? "gris" : "" }); s.style.width = Math.max(3, Math.round(v / max * 120)) + "px"; return el("div", { classe: "jauge" }, s, nb(v)); };

/* Les graphiques sont dessinés à la largeur réelle de leur carte (texte lisible), et redessinés si elle change. */
const graphes = new Map();
const graphe = (sel, f) => { graphes.set(sel, f); dessiner(sel); };
const dessiner = (sel) => { const c = $(sel), f = graphes.get(sel); if (c && f && c.offsetParent) c.replaceChildren(f(c.clientWidth - 36)); };
let attenteTaille; addEventListener("resize", () => { clearTimeout(attenteTaille); attenteTaille = setTimeout(() => graphes.forEach((_, k) => dessiner(k)), 150); });

/* ---------- Navigation ---------- */
const VUES = { apercu: ["Aperçu", "Ce que fait le pilote et ce qu'il attend de vous"], decider: ["À décider", "Propositions, questions et alertes du pilote"], ecrire: ["Écrire au pilote", "Une demande, une idée, un souci vu sur le site : le pilote la prend en charge"], chiffres: ["Chiffres", "Clics en direct ; visites relevées chaque matin pour la veille"], usage: ["Usage", "Où l'on clique, jusqu'où l'on lit, où l'on repart : mesure anonyme, en direct"], recherche: ["Recherche", "Ce que les gens tapent dans Google pour arriver sur le site : Search Console, relevée chaque matin par Francky"], ventes: ["Ventes", "Commandes bol importées, ventes Awin et Daisycon"], journal: ["Journal", "Les comptes rendus du pilote, du plus récent au plus ancien"] };
function montrer() {
  const v = VUES[location.hash.slice(1)] ? location.hash.slice(1) : "apercu";
  document.querySelectorAll(".vue").forEach((s) => (s.hidden = s.dataset.vue !== v));
  document.querySelectorAll(".nav a").forEach((a) => a.dataset.vue === v ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  graphes.forEach((_, k) => dessiner(k));
  if (v === "usage" && !us.charge) usage();
  if (v === "recherche" && !re.charge) recherche();
  $("#vers-ecrire").style.display = v === "ecrire" ? "none" : "";
  $("#titre").textContent = VUES[v][0]; $("#sous").textContent = VUES[v][1]; document.title = VUES[v][0] + " · Pilote";
}
addEventListener("hashchange", () => { montrer(); scrollTo(0, 0); $("#titre").focus({ preventScroll: true }); });

/* ---------- Décisions ---------- */
const LIBELLES = { ok: "accepté", non: "refusé", reponse: "réponse" };
const TYPES = { pr: { nom: "Proposition", icone: "pr", classe: "pr" }, q: { nom: "Question", icone: "question", classe: "q" }, al: { nom: "Alerte", icone: "alerte", classe: "al" } };
let transmis = { dernier: 0, liste: [] }, recentes = [], file = [], filtre = "tout";
const attente = (n) => recentes.find((d) => d.numero === n && d.id > transmis.dernier);

async function envoyer(it, choix, texte, noeud) {
  const ctrl = noeud.querySelectorAll("button, textarea"); ctrl.forEach((b) => (b.disabled = true));
  try {
    await local("/pilote/decision", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ numero: it.number, type: it.pull_request ? "pr" : "ticket", choix, texte }) });
    toast("C'est noté : " + LIBELLES[choix] + " pour #" + it.number + ". Transmis à GitHub dans l'heure.");
    await historique(); dessinerFile(); apercuFile();
  } catch (e) { toast("Pas envoyé : " + e.message, true); ctrl.forEach((b) => (b.disabled = false)); }
}

function carteItem(it, compact) {
  const t = TYPES[it.genre], at = attente(it.number), corps = (it.body ?? "").trim();
  const n = el(compact ? "a" : "article", { classe: "item" + (compact ? " lien-item" : ""), href: compact ? "#decider" : null }, el("span", { classe: "ico " + t.classe, title: t.nom }, ico(t.icone)),
    el("div", { classe: "t" }, it.title),
    el("div", { classe: "m" }, el("span", { classe: "pastille " + (it.genre === "pr" ? "info" : it.genre === "q" ? "warn" : "bad") }, t.nom),
      el("span", { texte: "#" + it.number }), el("span", {}, ilya(it.created_at)), compact ? null : lien(it.html_url, "GitHub")));
  if (compact) { if (at) n.append(el("div", {}, el("span", { classe: "pastille ok" }, ico("horloge"), "Décision envoyée"))); return n; }
  const bas = el("div");
  if (corps) bas.append(el("details", {}, el("summary", {}, ico("chevron"), "Lire le détail"), markdown(corps.slice(0, 8000))));
  if (at) { bas.append(el("div", { classe: "actions" }, el("span", { classe: "pastille ok" }, ico("horloge"), "Votre décision (" + LIBELLES[at.choix] + ", " + date(at.cree) + ") part vers GitHub dans l'heure"))); n.append(bas); return n; }
  const zone = el("textarea", { placeholder: "Votre réponse au pilote. Visible sur GitHub : ni montant, ni donnée personnelle.", maxlength: "1500", "aria-label": "Votre réponse" }); zone.hidden = true;
  const envoyerRep = el("button", { classe: "btn primaire petit", type: "button", hidden: true, onclick: () => zone.value.trim() ? envoyer(it, "reponse", zone.value.trim(), n) : zone.focus() }, ico("message"), "Envoyer la réponse");
  const repondre = el("button", { classe: "btn fantome", type: "button", onclick: () => { zone.hidden = !zone.hidden; envoyerRep.hidden = zone.hidden; if (!zone.hidden) zone.focus(); } }, ico("message"), "Répondre");
  const actions = el("div", { classe: "actions" });
  if (it.genre === "pr") actions.append(
    el("button", { classe: "btn vert", type: "button", onclick: async () => { if (await confirmer("Accepter la proposition #" + it.number + " ?", "Elle sera fusionnée et le site republié automatiquement.", "Accepter et publier")) envoyer(it, "ok", "", n); } }, ico("ok"), "Accepter"),
    el("button", { classe: "btn danger", type: "button", onclick: async () => { if (await confirmer("Refuser la proposition #" + it.number + " ?", "Elle sera fermée sans être fusionnée. Le pilote verra votre refus.", "Refuser", true)) envoyer(it, "non", "", n); } }, ico("x"), "Refuser"));
  else if (it.genre === "q") actions.append(
    el("button", { classe: "btn vert", type: "button", onclick: async () => { if (await confirmer("Suivre sa recommandation (#" + it.number + ") ?", "Le pilote appliquera ce qu'il recommande dans le ticket.", "D'accord")) envoyer(it, "ok", "", n); } }, ico("ok"), "D'accord avec lui"),
    el("button", { classe: "btn danger", type: "button", onclick: async () => { if (await confirmer("Répondre non (#" + it.number + ") ?", "Le pilote ne fera pas ce qu'il propose.", "Non", true)) envoyer(it, "non", "", n); } }, ico("x"), "Non"));
  actions.append(repondre, envoyerRep);
  bas.append(zone, actions); n.append(bas); return n;
}

function dessinerFile() {
  const compte = { tout: file.length, pr: 0, q: 0, al: 0 }; file.forEach((i) => compte[i.genre]++);
  $("#filtres").replaceChildren(...[["tout", "Tout"], ["pr", "Propositions"], ["q", "Questions"], ["al", "Alertes"]].map(([k, l]) =>
    el("button", { classe: "puce", type: "button", "aria-pressed": String(filtre === k), onclick: () => { filtre = k; dessinerFile(); } }, l, el("span", { classe: "badge discret", texte: String(compte[k]) }))));
  const liste = file.filter((i) => filtre === "tout" || i.genre === filtre);
  $("#file").replaceChildren(...(liste.length ? liste.map((i) => carteItem(i)) : [vide(filtre === "tout" ? "Rien à décider" : "Rien dans cette catégorie", "Le pilote vous préviendra quand il aura besoin de vous.")]));
  const ouverts = file.filter((i) => !attente(i.number)).length, b = $("#nb-nav");
  b.hidden = !ouverts; b.textContent = String(ouverts);
}
function apercuFile() {
  const ouverts = file.filter((i) => !attente(i.number)); $("#ap-nb").textContent = String(ouverts.length);
  $("#ap-file").replaceChildren(...(file.length ? file.slice(0, 4).map((i) => carteItem(i, true)) : [vide("Rien à décider", "Tout est à jour.")]));
  const al = file.filter((i) => i.genre === "al");
  $("#ap-alertes").replaceChildren(...(al.length ? [el("div", { classe: "bandeau bad", role: "alert" }, ico("alerte"), el("div", {}, el("b", { texte: al.length === 1 ? "Une alerte ouverte" : al.length + " alertes ouvertes" }), el("span", { texte: al.map((a) => a.title).join(" · ") + " " }), el("a", { href: "#decider", texte: "Voir" })))] : []));
}

async function historique() {
  try {
    recentes = await local("/pilote/decision");
    const res = Object.fromEntries((transmis.liste ?? []).map((d) => [d.id, d.resultat]));
    $("#historique").replaceChildren(tableau([["Quand"], ["Sujet"], ["Décision"], ["État"]], recentes.map((d) => [
      date(d.cree), lien("https://github.com/" + REPO + "/issues/" + d.numero, (d.type === "pr" ? "PR #" : "Ticket #") + d.numero),
      el("span", {}, el("b", { texte: LIBELLES[d.choix] }), d.texte ? el("span", { classe: "faible", texte: " — « " + d.texte.slice(0, 110) + (d.texte.length > 110 ? "…" : "") + " »" }) : null),
      d.id <= transmis.dernier ? el("span", { classe: "pastille ok" }, ico("ok"), res[d.id] ?? "transmise") : el("span", { classe: "pastille warn" }, ico("horloge"), "en attente")]), "Aucune décision pour l'instant."));
  } catch (e) { erreur($("#historique"), e); }
}

async function decisions() {
  $("#file").replaceChildren(...squelette(70, 3)); $("#ap-file").replaceChildren(...squelette(54, 3));
  try { transmis = JSON.parse(await gh("/contents/quand-acheter/pilote/decisions.json", "application/vnd.github.raw")); } catch { /* pas encore de fichier */ }
  await historique();
  try {
    const lire = (label) => gh("/issues?state=open&per_page=50&labels=" + encodeURIComponent(label));
    const [p, q, a] = await Promise.all([lire("proposition"), lire("à décider"), lire("alerte")]);
    const vus = new Set(); file = [];
    for (const [liste, genre] of [[a, "al"], [p, "pr"], [q, "q"]]) for (const i of liste) if (!vus.has(i.number)) { vus.add(i.number); file.push({ ...i, genre: i.pull_request ? "pr" : genre }); }
    file.sort((x, y) => ({ al: 0, q: 1, pr: 2 }[x.genre] - { al: 0, q: 1, pr: 2 }[y.genre]) || new Date(y.created_at) - new Date(x.created_at));
    dessinerFile(); apercuFile();
  } catch (e) { erreur($("#file"), e); erreur($("#ap-file"), e); }
}

/* ---------- Écrire au pilote ---------- */
const EXEMPLES = ["Ajouter un marchand : ", "Ce prix me semble faux : ", "Idée de page : ", "Bug vu sur le site : "];
$("#ec-exemples").replaceChildren(...EXEMPLES.map((x) => el("button", { type: "button", texte: x.replace(/ : $/, ""), onclick: () => { const z = $("#ec-texte"); if (!z.value.trim()) z.value = x; z.focus(); z.setSelectionRange(z.value.length, z.value.length); compter(); } })));
const compter = () => { $("#ec-compte").textContent = $("#ec-texte").value.length + " / 3000"; };
$("#ec-texte").addEventListener("input", compter);
$("#ec-texte").addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) $("#ec-envoyer").click(); });
$("#ec-envoyer").addEventListener("click", async () => {
  const z = $("#ec-texte"), b = $("#ec-envoyer"), t = z.value.trim();
  if (t.length < 3) { z.focus(); return; }
  b.disabled = z.disabled = true;
  try {
    await local("/pilote/message", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ texte: t }) });
    z.value = ""; compter(); toast("Message envoyé. Il devient un ticket dans l'heure ; le pilote le traite à son prochain passage.");
    await messages();
  } catch (e) { toast("Pas envoyé : " + e.message, true); }
  b.disabled = z.disabled = false;
});
async function messages() {
  const cible = $("#ec-liste");
  try {
    const [liste, tickets] = await Promise.all([local("/pilote/message"), gh("/issues?state=all&labels=demande&per_page=50").catch(() => [])]);
    const parId = Object.fromEntries((transmis.demandes ?? []).map((d) => [d.id, d.ticket]));
    const tk = Object.fromEntries(tickets.map((i) => [i.number, i]));
    cible.replaceChildren(tableau([["Quand"], ["Message"], ["État"]], liste.map((m) => {
      const n = parId[m.id], i = n ? tk[n] : null;
      const etat = !n ? el("span", { classe: "pastille warn" }, ico("horloge"), "en route vers GitHub")
        : i?.state === "closed" ? el("span", { classe: "pastille ok" }, ico("ok"), lien(i.html_url, "traité · #" + n))
        : el("span", { classe: "pastille info" }, ico("message"), lien("https://github.com/" + REPO + "/issues/" + n, "#" + n + (i?.comments ? " · " + i.comments + " réponse" + (i.comments > 1 ? "s" : "") : " · à traiter")));
      return [date(m.cree), el("span", { texte: m.texte.length > 160 ? m.texte.slice(0, 159) + "…" : m.texte }), etat];
    }), "Aucun message pour l'instant."));
  } catch (e) { erreur(cible, e); }
}

/* ---------- Journal ---------- */
async function journal() {
  $("#jo-liste").replaceChildren(...squelette(160, 2)); $("#ap-journal").replaceChildren(...squelette(90));
  try {
    const t = (await gh("/issues?state=open&labels=journal&per_page=1"))[0];
    if (!t) { $("#jo-liste").replaceChildren(el("div", { classe: "carte" }, vide("Pas encore de journal"))); $("#ap-journal").replaceChildren(vide("Pas encore de journal")); return; }
    const depuis = new Date(Date.now() - 14 * 864e5).toISOString();
    const coms = (await gh("/issues/" + t.number + "/comments?per_page=50&since=" + depuis)).reverse();
    const etat = $("#etat-pilote"), der = coms.find((c) => c.body.includes("🤖")) ?? coms[0];
    if (der) { const h = (Date.now() - new Date(der.created_at)) / 36e5; etat.replaceChildren(el("span", { classe: "point " + (h < 30 ? "ok" : h < 54 ? "warn" : "bad") }), el("span", { texte: "Dernier passage " + ilya(der.created_at) })); etat.title = date(der.created_at); }
    else etat.replaceChildren(el("span", { classe: "point warn" }), el("span", { texte: "Aucun passage depuis 14 jours" }));
    $("#ap-journal").replaceChildren(der ? el("div", {}, el("div", { classe: "aide", texte: date(der.created_at) }), (() => { const m = markdown(der.body); return m; })()) : vide("Le pilote n'a rien écrit ces 14 derniers jours."));
    $("#jo-liste").replaceChildren(...(coms.length ? coms.map((c, i) => el("article", { classe: "carte" },
      el("div", { classe: "tete" }, el("h2", { texte: new Date(c.created_at).toLocaleDateString("fr-BE", { weekday: "long", day: "numeric", month: "long" }) }), i === 0 ? el("span", { classe: "pastille info", texte: "Le plus récent" }) : null, el("span", { classe: "plus" }, lien(c.html_url, "GitHub"))),
      el("div", { classe: "corps" }, markdown(c.body, true)))) : [el("div", { classe: "carte" }, vide("Rien ces 14 derniers jours"))]),
      el("p", { classe: "aide" }, "Plus ancien : ", lien(t.html_url, "tout le journal sur GitHub")));
  } catch (e) { erreur($("#jo-liste"), e); erreur($("#ap-journal"), e); }
}

/* ---------- Chiffres ---------- */
let stats = null;
async function chiffres() {
  if (!stats) { for (const id of ["#ap-kpis", "#ch-kpis", "#ve-kpis"]) $(id).replaceChildren(...squelette(118, 4)); $("#ap-graph").replaceChildren(...squelette(200)); }
  try {
    const s = stats = await local("/pilote/stats"), c = s.clics, jours = [...s.jours].reverse();
    const v1 = s.jours.find((j) => j.visites != null);
    const sem = (a, b) => s.jours.slice(a, b).reduce((t, j) => t + j.clics, 0);
    const bol = s.bol ?? {}, aw = s.awin?.ventes7j;
    const ventes30 = bol.j30?.ventes ?? 0;
    const kClics7 = kpi("clic", "Clics · 7 jours", el("span", {}, nb(c.j7.total), " ", delta(sem(0, 7), sem(7, 14))), nb(c.j7.payes) + " vers des marchands qui paient", sparkline(jours.map((j) => j.clics)));
    $("#ap-kpis").replaceChildren(
      kpi("clic", "Clics aujourd'hui", nb(c.auj.total), nb(c.auj.payes) + " rémunérés"),
      kClics7,
      kpi("oeil", "Visites", v1 ? nb(v1.visites) : "–", v1 ? "le " + jj(v1.jour) + ", dont " + nb(v1.belgique) + " de Belgique" : "pas encore relevées", sparkline(jours.map((j) => j.belgique ?? 0))),
      kpi("euro", "Commission bol · 30 jours", bol.j30 ? eur(bol.j30.commission) : "–", bol.j30 ? nb(ventes30) + " vente" + (ventes30 > 1 ? "s" : "") + (aw ? " · Awin : " + nb(aw.total) + " sur 7 j" : "") : "importez le rapport bol (onglet Ventes)"));
    const clicsJ = [{ nom: "Rémunérés", couleur: "var(--chart-1)", cle: (j) => j.payes }, { nom: "Autres marchands", couleur: "var(--chart-2)", cle: (j) => j.clics - j.payes }];
    graphe("#ap-graph", (l) => barres(jours, clicsJ, { largeur: l }));
    $("#ch-kpis").replaceChildren(
      kpi("clic", "Clics aujourd'hui", nb(c.auj.total), nb(c.auj.payes) + " rémunérés"), kClics7.cloneNode(true),
      kpi("clic", "Clics · 30 jours", nb(c.j30.total), nb(c.j30.payes) + " rémunérés (" + (c.j30.total ? Math.round(c.j30.payes / c.j30.total * 100) : 0) + " %)"),
      kpi("oeil", "Visites de Belgique", v1 ? nb(v1.belgique) : "–", v1 ? "le " + jj(v1.jour) + " sur " + nb(v1.visites) + " visites" : "pas encore relevées"));
    graphe("#ch-visites", (l) => barres(jours.filter((j) => j.visites != null), [{ nom: "Belgique", couleur: "var(--chart-1)", cle: (j) => j.belgique }, { nom: "Ailleurs (souvent des robots)", couleur: "var(--chart-2)", cle: (j) => (j.visites ?? 0) - (j.belgique ?? 0) }], { largeur: l }));
    graphe("#ch-clics", (l) => barres(jours, clicsJ, { largeur: l }));
    // Visites par version du site (métriques du matin, depuis le 11 décembre 2026).
    const jv = jours.filter((j) => j.versions);
    if (jv.length) { graphe("#ch-sites", (l) => barres(jv, [{ nom: "Belgique (FR)", couleur: "var(--chart-1)", cle: (j) => j.versions.be?.visites ?? 0 }, { nom: "France (/fr/)", couleur: "var(--chart-2)", cle: (j) => j.versions.fr?.visites ?? 0 }, { nom: "Néerlandais (wanneerkopen)", couleur: "var(--chart-3)", cle: (j) => j.versions.nl?.visites ?? 0 }], { largeur: l }));
      const v0 = jv[0].versions; $("#ch-sites").append(tableau([["Le " + jj(jv[0].jour)], ["Visites", "n"], ["De Belgique", "n"], ["De France", "n"], ["Des Pays-Bas", "n"]],
        [["Belgique (FR)", "be"], ["France (/fr/)", "fr"], ["Néerlandais", "nl"]].map(([t, k]) => [el("b", { texte: t }), nb(v0[k]?.visites ?? 0), nb(v0[k]?.belgique ?? 0), nb(v0[k]?.france ?? 0), nb(v0[k]?.paysBas ?? 0)]), ""));
    } else $("#ch-sites").replaceChildren(el("p", { classe: "aide", texte: "Le détail par site arrive avec le relevé de demain matin." }));
    const max = Math.max(1, ...c.marchands.map((m) => m.j30));
    $("#ch-maj").textContent = "en direct · " + new Date(s.genere).toLocaleTimeString("fr-BE", { hour: "2-digit", minute: "2-digit" });
    $("#ch-marchands").replaceChildren(tableau([["Marchand"], ["Rémunéré"], ["Aujourd'hui", "n"], ["7 jours", "n"], ["30 jours"]], c.marchands.map((m) => [
      el("b", { texte: m.marchand }), m.paye ? el("span", { classe: "pastille ok" }, "Oui") : el("span", { classe: "pastille neutre" }, "Non"), nb(m.auj), nb(m.j7), jauge(m.j30, max, !m.paye)])));
    const page_ = (x) => lien("https://" + x.site + x.page, el("span", { classe: "coupe", texte: (x.site.startsWith("wanneer") ? "NL · " : "") + decodeURIComponent(x.page) }));
    $("#ch-pages").replaceChildren(tableau([["Page"], ["Clics", "n"]], c.pages.map((x) => [page_(x), nb(x.n)])));
    $("#ch-espaces").replaceChildren(tableau([["Espace"], ["7 jours", "n"], ["30 jours", "n"]], (c.espaces ?? []).map((x) => [el("b", { texte: x.zone }), nb(x.j7), nb(x.j30)]), "Pas encore de clic."));
    const h = s.hier;
    if (h) $("#ch-sources-t").textContent = "Sources des visiteurs belges · " + jj(h.jour);
    $("#ch-sources").replaceChildren(tableau([["Source"], ["Visites", "n"]], (h?.sources ?? []).map((x) => [x.source || "Direct", nb(x.visites)]), "Pas encore relevé."));
    // Sections suivies : visites (métriques du matin, 7 derniers jours relevés) et clics ; sous chaque section, ses pages les plus vues hier.
    $("#ch-sections").replaceChildren(tableau([["Section ou page"], ["Visites", "n"], ["Belgique", "n"], ["Clics", "n"], ["Rémunérés", "n"]], (s.sections ?? []).flatMap((x) => [
      [el("b", { texte: x.nom }), nb(x.visites7), nb(x.belgique7), nb(x.clics7), nb(x.payes7)],
      ...x.pages.slice(0, 5).map((p) => { const i = p.page.indexOf("/"), site = p.page.slice(0, i), page = p.page.slice(i); return [page_({ site, page }), nb(p.visites), "", "", ""]; })]), "Pas encore relevé."));
    $("#ch-jours").replaceChildren(tableau([["Jour"], ["Visites", "n"], ["Belgique", "n"], ["Clics", "n"], ["Rémunérés", "n"], ["Ventes bol", "n"]], s.jours.map((j) => [jj(j.jour), nb(j.visites), nb(j.belgique), nb(j.clics), nb(j.payes), j.ventesBol ? nb(j.ventesBol) : el("span", { classe: "faible", texte: "–" })])));
    macro(s.macro);
    retour(s.retour);
  } catch (e) { for (const id of ["#ap-kpis", "#ch-kpis", "#ap-graph", "#ch-marchands"]) erreur($(id), e); }
}

// Depuis le début : totaux, annonceurs (réseau, statut) et mois par mois. Les clics vers un marchand non partenaire
// sont des commissions perdues : ils disent où postuler en priorité.
const STATUTS = { accepte: ["ok", "Accepté"], attente: ["warn", "En attente"], refuse: ["bad", "Refusé"], "a-faire": ["info", "À demander"], aucun: ["neutre", "Pas de programme"], inconnu: ["neutre", "Inconnu"] };
function macro(x) {
  if (!x) return;
  const tot = x.annonceurs.reduce((t, a) => t + a.n, 0), payes = x.annonceurs.filter((a) => a.statut === "accepte").reduce((t, a) => t + a.n, 0);
  const perdus = x.annonceurs.filter((a) => a.statut !== "accepte").reduce((t, a) => t + a.n, 0), acceptes = new Set(x.annonceurs.filter((a) => a.statut === "accepte").map((a) => a.nom));
  if (x.debut) $("#ch-macro-t").textContent = "Depuis le début · clics depuis le " + jj(x.debut) + (x.visites ? ", visites depuis le " + jj(x.visites.debut) : "");
  $("#ch-macro-kpis").replaceChildren(
    kpi("clic", "Clics vers les marchands", nb(tot), nb(payes) + " rémunérés (" + (tot ? Math.round(payes / tot * 100) : 0) + " %)"),
    kpi("oeil", "Visites", x.visites ? nb(x.visites.total) : "–", x.visites ? nb(x.visites.belgique) + " de Belgique, jusqu'au " + jj(x.visites.fin) : "cumul pas encore calculé"),
    kpi("clic", "Clics sans commission", nb(perdus), "vers des marchands non partenaires"),
    kpi("euro", "Annonceurs acceptés", nb(acceptes.size), x.enAttente.length + " programme" + (x.enAttente.length > 1 ? "s" : "") + " Awin en attente"));
  const max = Math.max(1, ...x.annonceurs.map((a) => a.n));
  $("#ch-annonceurs").replaceChildren(tableau([["Annonceur"], ["Réseau"], ["Statut"], ["Clics"], ["dont NL", "n"], ["Depuis"]], x.annonceurs.map((a) => {
    const [c, t] = STATUTS[a.statut] ?? STATUTS.inconnu;
    return [el("b", { texte: a.nom }), el("span", { classe: "faible", texte: a.reseau }), el("span", { classe: "pastille " + c }, t), jauge(a.n, max, a.statut !== "accepte"), nb(a.nl), jj(a.premier)];
  })));
  $("#ch-mois").replaceChildren(tableau([["Mois"], ["Visites", "n"], ["Belgique", "n"], ["Clics", "n"], ["Rémunérés", "n"], ["Part rémunérée", "n"]], x.mois.toReversed().map((m) => [
    new Date(m.mois + "-01T12:00:00Z").toLocaleDateString("fr-BE", { month: "long", year: "numeric" }), nb(m.visites), nb(m.belgique), nb(m.clics), nb(m.payes), m.clics ? Math.round(m.payes / m.clics * 100) + " %" : "–"])));
}

// Retour des visiteurs : alertes e-mail, notifications, et entrées sur le site par provenance (7 jours, 30 jours, depuis le début).
const PROV = { alerte: "Alerte e-mail", push: "Notification", lettre: "Lettre du jeudi", brevo: "Rappel par e-mail", extension: "Extension Chrome", application: "Mode application", directe: "Directe" };
const EVTS = [["alerte-demande", "Demandes d'alerte e-mail", "confirmées chez Brevo"], ["alerte-arret", "Désinscriptions des alertes"], ["push-abonnement", "Abonnements aux notifications"],
  ["push-arret", "Arrêts des notifications"], ["push-envoi", "Notifications envoyées"], ["push-mort", "Abonnements morts", "supprimés"]];
function retour(r) {
  if (!r) return;
  const e = r.evenements, s = r.entrees, P = ["j7", "j30", "tout"], ajoute = (l, k) => Object.fromEntries(P.map((p) => [p, l.reduce((t, x) => t + s[x][k][p], 0)]));
  const msg = ["alerte", "push", "lettre", "brevo"], mE = ajoute(msg, "entrees"), mG = ajoute(msg, "engagees"), dE = ajoute(["application", "directe"], "entrees"), dG = ajoute(["application", "directe"], "engagees");
  $("#ch-retour-kpis").replaceChildren(
    kpi("message", "Demandes d'alerte · 30 jours", nb(e["alerte-demande"].j30), nb(e["alerte-demande"].j7) + " sur 7 jours · " + nb(e["alerte-arret"].j30) + " désinscription" + (e["alerte-arret"].j30 > 1 ? "s" : "")),
    kpi("alerte", "Notifications actives", nb(r.actifs), nb(e["push-abonnement"].j30) + " abonnement" + (e["push-abonnement"].j30 > 1 ? "s" : "") + " et " + nb(e["push-arret"].j30) + " arrêt" + (e["push-arret"].j30 > 1 ? "s" : "") + " sur 30 jours"),
    kpi("boite", "Retours par nos messages · 30 jours", nb(mE.j30), mE.j30 ? pc(mG.j30, mE.j30) + " engagées · e-mails, notifications, lettre" : "e-mails, notifications, lettre"),
    kpi("accueil", "Directes ou en application · 30 jours", nb(dE.j30), dE.j30 ? pc(dG.j30, dE.j30) + " engagées · " + nb(s.application.entrees.j30) + " en application" : "favori, adresse tapée, site installé"));
  $("#ch-fidelite-t").textContent = r.debut.fidelite ? "depuis le " + jj(r.debut.fidelite) : "";
  $("#ch-fidelite").replaceChildren(tableau([["Événement"], ["7 jours", "n"], ["30 jours", "n"], ["Depuis le début", "n"]], EVTS.map(([k, l, d]) => [el("span", {}, el("b", { texte: l }), d ? el("span", { classe: "faible", texte: " · " + d }) : null), nb(e[k].j7), nb(e[k].j30), nb(e[k].tout)])));
  const tx = (a, b) => (b ? el("span", { classe: "faible", texte: " · " + pc(a, b) }) : null);
  $("#ch-encart").replaceChildren(tableau([["Encart"], ["7 jours", "n"], ["30 jours", "n"], ["Depuis le début", "n"]], [
    [el("b", { texte: "Affichages" }), ...P.map((p) => nb(e["encart-vu"][p]))],
    [el("span", {}, el("b", { texte: "Fermetures" }), el("span", { classe: "faible", texte: " · part des affichages" })), ...P.map((p) => el("span", {}, nb(e["encart-ferme"][p]), tx(e["encart-ferme"][p], e["encart-vu"][p])))],
    [el("span", {}, el("b", { texte: "Demandes depuis l'encart" }), el("span", { classe: "faible", texte: " · part des affichages" })), ...P.map((p) => el("span", {}, nb(e["lettre-encart"][p]), tx(e["lettre-encart"][p], e["encart-vu"][p])))],
    [el("b", { texte: "Demandes depuis la page de la lettre" }), ...P.map((p) => nb(e["lettre-page"][p]))]]));
  const ligne = (l, E, G) => [l, ...P.map((p) => el("span", { title: E[p] ? nb(G[p]) + " engagées sur " + nb(E[p]) : null }, nb(E[p]), E[p] ? el("span", { classe: "faible", texte: " · " + pc(G[p], E[p]) }) : null))];
  const tE = ajoute(Object.keys(PROV), "entrees"), tG = ajoute(Object.keys(PROV), "engagees");
  $("#ch-entrees").replaceChildren(tableau([["Provenance"], ["7 jours", "n"], ["30 jours", "n"], ["Depuis le début", "n"]], [
    ...Object.entries(PROV).map(([k, l]) => ligne(el("b", { texte: l }), s[k].entrees, s[k].engagees)), ligne(el("b", { texte: "Total" }), tE, tG)]));
}

/* ---------- Recherche Google (Search Console relevée chaque matin par Francky) ---------- */
const PAYS_G = { bel: "Belgique", fra: "France", nld: "Pays-Bas", can: "Canada", che: "Suisse", lux: "Luxembourg", usa: "États-Unis", deu: "Allemagne", gbr: "Royaume-Uni", mar: "Maroc", esp: "Espagne", ita: "Italie" };
const APPAREILS_G = { DESKTOP: "Ordinateur", MOBILE: "Téléphone", TABLET: "Tablette" };
const SITES_G = { "quandacheter.com": "quandacheter.com (BE, FR)", "wanneerkopen.com": "wanneerkopen.com (NL)" };
const re = { d: null, site: "quandacheter.com", charge: false };
const pctG = (x) => (x == null ? "–" : (x * 100).toLocaleString("fr-BE", { maximumFractionDigits: 1 }) + " %");
const posG = (x) => (x == null ? "–" : Number(x).toLocaleString("fr-BE", { minimumFractionDigits: 1, maximumFractionDigits: 1 }));
const evolG = (a, b) => { if (b == null) return el("span", { classe: "delta egal", title: "absent des 28 jours d'avant" }, "nouveau"); if (!b) return null;
  const p = Math.round((a - b) / b * 100); return el("span", { classe: "delta " + (p > 0 ? "haut" : p < 0 ? "bas" : "egal"), title: "par rapport aux 28 jours d'avant (" + nb(b) + ")" }, (p > 0 ? "+" : "") + p + " %"); };
const evolPosG = (a, b) => { if (a == null || b == null) return null; const d = Math.round((a - b) * 10) / 10;
  return el("span", { classe: "delta " + (d < 0 ? "haut" : d > 0 ? "bas" : "egal"), title: "position moyenne sur les 28 jours d'avant : " + posG(b) }, d === 0 ? "=" : (d < 0 ? "▲ " : "▼ ") + posG(Math.abs(d))); };
const cheminG = (p) => { try { return decodeURIComponent(new URL(p).pathname); } catch (e) { return p; } };
const pageG = (p) => (p ? lien(p, el("span", { classe: "coupe", texte: cheminG(p) })) : el("span", { classe: "faible", texte: "–" }));
const requeteG = (q) => lien("https://www.google.com/search?q=" + encodeURIComponent(q), el("span", { classe: "coupe", texte: q }));
function attenteG(titre, d) {
  const etapes = ["Google Cloud (console.cloud.google.com) : créer un projet, puis activer « Google Search Console API ».",
    "Dans ce projet : IAM et administration → Comptes de service → créer un compte (sans rôle), puis Clés → Ajouter une clé → JSON. Le fichier se télécharge.",
    "Search Console → Paramètres → Utilisateurs et autorisations → Ajouter un utilisateur : l'adresse du compte de service (…@….iam.gserviceaccount.com), autorisation « Restreint ». Pour quandacheter.com et pour wanneerkopen.com.",
    "Déposer la clé sur Francky depuis le Mac (commande dans serveur/LISEZMOI.md, section Search Console). Les chiffres arrivent ici au passage suivant (chaque matin à 7 h 05)."];
  return el("div", { classe: "carte" }, el("div", { classe: "corps" }, el("p", {}, el("b", { texte: titre })),
    d?.manque?.length ? el("p", { classe: "faible", texte: "Manque : " + d.manque.join(" ; ") }) : null,
    d?.erreurs?.length ? el("p", { classe: "erreur", texte: "Erreurs : " + d.erreurs.join(" ; ") }) : null,
    el("ol", {}, etapes.map((t) => el("li", { texte: t })))));
}
async function recherche(force) {
  re.charge = true;
  if (!re.d || force) { if (!re.d) $("#re-kpis").replaceChildren(...squelette(118, 4));
    try { re.d = JSON.parse(await gh("/contents/gsc.json?ref=donnees-gsc", "application/vnd.github.raw")); }
    catch (e) { $("#re-kpis").replaceChildren(); $("#re-site").replaceChildren(); $("#re-corps").hidden = true;
      if (String(e.message).includes("404")) $("#re-etat").replaceChildren(attenteG("Francky n'a encore rien déposé : le premier relevé part chaque matin à 7 h 05.", null)); else erreur($("#re-etat"), e); return; } }
  const d = re.d, sites = Object.keys(d.proprietes ?? {});
  if (!sites.length) { $("#re-kpis").replaceChildren(); $("#re-site").replaceChildren(); $("#re-corps").hidden = true; $("#re-etat").replaceChildren(attenteG("Francky attend la clé Google pour lire la Search Console.", d)); return; }
  if (!sites.includes(re.site)) re.site = sites[0];
  puces("#re-site", sites.map((s) => [s, SITES_G[s] ?? s]), re.site, (k) => { re.site = k; recherche(); });
  $("#re-etat").replaceChildren(d.manque?.length || d.erreurs?.length ? el("p", { classe: "aide" }, el("b", { texte: "À noter : " }), [...(d.manque ?? []).map((x) => "manque " + x), ...(d.erreurs ?? [])].join(" ; ")) : "");
  $("#re-corps").hidden = false;
  const p = d.proprietes[re.site], t = p.total ?? {}, ta = p.totalAvant ?? {};
  $("#re-maj").textContent = "du " + jj(p.periode[0]) + " au " + jj(p.periode[1]) + " · relevé par Francky " + ilya(d.genere);
  $("#re-kpis").replaceChildren(
    kpi("clic", "Clics depuis Google · 28 jours", el("span", {}, nb(t.clics), " ", evolG(t.clics, ta.clics)), "jusqu'au " + jj(p.periode[1]) + " (Google a 3 jours de retard)", sparkline(p.jours.map((j) => j.clics))),
    kpi("oeil", "Impressions", el("span", {}, nb(t.impressions), " ", evolG(t.impressions, ta.impressions)), "fois où le site est apparu dans les résultats", sparkline(p.jours.map((j) => j.impressions))),
    kpi("cible", "Taux de clic", pctG(t.ctr), "28 jours d'avant : " + pctG(ta.ctr)),
    kpi("graph", "Position moyenne", el("span", {}, posG(t.position), " ", evolPosG(t.position, ta.position)), "1 = premier résultat ; plus bas, c'est mieux"));
  graphe("#re-clics", (l) => barres(p.jours, [{ nom: "Clics", couleur: "var(--chart-1)", cle: (j) => j.clics }], { largeur: l }));
  graphe("#re-impressions", (l) => barres(p.jours, [{ nom: "Impressions", couleur: "var(--chart-2)", cle: (j) => j.impressions }], { largeur: l }));
  const pi = p.pistes ?? {};
  $("#re-presque").replaceChildren(tableau([["Requête"], ["Impressions", "n"], ["Position", "n"], ["Page"]], (pi.presque ?? []).map((x) => [requeteG(x.requete), nb(x.impressions), posG(x.position), pageG(x.page)]),
    "Aucune requête entre la 4e et la 20e place avec assez d'impressions."));
  $("#re-peu").replaceChildren(tableau([["Requête"], ["Impressions", "n"], ["Taux de clic", "n"], ["Position", "n"], ["Page"]], (pi.peuCliquees ?? []).map((x) => [requeteG(x.requete), nb(x.impressions), pctG(x.ctr), posG(x.position), pageG(x.page)]),
    "Rien à signaler : les requêtes bien placées sont cliquées normalement."));
  $("#re-requetes").replaceChildren(tableau([["Requête"], ["Clics", "n"], ["Impressions", "n"], ["Taux de clic", "n"], ["Position", "n"], ["Évolution", "n"], ["Page"]],
    (p.requetes ?? []).map((x) => [requeteG(x.requete), el("span", {}, nb(x.clics), " ", evolG(x.clics, x.avant?.clics)), nb(x.impressions), pctG(x.ctr), posG(x.position), evolPosG(x.position, x.avant?.position) ?? el("span", { classe: "faible", texte: "–" }), pageG(x.page)]),
    "Pas encore de requête."));
  $("#re-pages").replaceChildren(tableau([["Page"], ["Clics", "n"], ["Impressions", "n"], ["Taux de clic", "n"], ["Position", "n"], ["Évolution", "n"]],
    (p.pages ?? []).map((x) => [pageG(x.page), el("span", {}, nb(x.clics), " ", evolG(x.clics, x.avant?.clics)), nb(x.impressions), pctG(x.ctr), posG(x.position), evolPosG(x.position, x.avant?.position) ?? el("span", { classe: "faible", texte: "–" })]),
    "Pas encore de page."));
  $("#re-baisse").replaceChildren(tableau([["Page"], ["Clics", "n"], ["Avant", "n"], ["Position", "n"], ["Avant", "n"]],
    (pi.pagesEnBaisse ?? []).map((x) => [pageG(x.page), nb(x.clics), nb(x.clicsAvant), posG(x.position), posG(x.positionAvant)]), "Aucune page ne perd de clics."));
  $("#re-nouvelles").replaceChildren(tableau([["Requête"], ["Impressions", "n"], ["Position", "n"], ["Page"]], (pi.nouvelles ?? []).map((x) => [requeteG(x.requete), nb(x.impressions), posG(x.position), pageG(x.page)]),
    "Pas de nouvelle requête avec assez d'impressions."));
  $("#re-pays").replaceChildren(tableau([["Pays"], ["Clics", "n"], ["Impressions", "n"], ["Position", "n"]], (p.pays ?? []).map((x) => [PAYS_G[x.pays] ?? x.pays.toUpperCase(), nb(x.clics), nb(x.impressions), posG(x.position)])));
  $("#re-appareils").replaceChildren(tableau([["Appareil"], ["Clics", "n"], ["Impressions", "n"], ["Taux de clic", "n"], ["Position", "n"]], (p.appareils ?? []).map((x) => [APPAREILS_G[x.appareil] ?? x.appareil, nb(x.clics), nb(x.impressions), pctG(x.ctr), posG(x.position)])));
}

/* ---------- Usage ---------- */
const MODELES = { "/": "Accueil", "/produit/*": "Fiche produit", "/meilleur-moment-pour-acheter/*": "Rayon", "/meilleur-moment-pour-acheter/": "Liste des rayons",
  "/guides/*": "Guide", "/guides/": "Liste des guides", "/quand-acheter/*": "Quand acheter : produit", "/quand-acheter/": "Quand acheter", "/comparer/*": "Comparatif",
  "/comparer/": "Comparer", "/marque/*": "Marque", "/selection/*": "Sélection", "/meilleur/*": "Par budget", "/meilleur/": "Par budget : liste", "/produits/": "Catalogue et recherche",
  "/baisses/": "Baisses du jour", "/moins-cher/": "Moins cher ailleurs", "/idees-cadeaux/": "Idées cadeaux", "/idees-cadeaux/*": "Idées cadeaux : thème", "/newsletter/": "Lettre du jeudi", "/extension/": "Extension Chrome",
  "/mes-produits/": "Mes produits", "/ajouter/": "Faire suivre un produit", "/calendrier/": "Calendrier", "/soldes/": "Soldes", "/barometre/": "Baromètre", autre: "Autres pages" };
const REPERES = { "z:liste": "liste des offres", "z:barre": "barre d'achat", "z:autres": "« Comparer aussi »" };
const APPAREILS = { o: ["Ordinateur", 1280, 900], a: ["Tablette", 820, 1100], t: ["Téléphone", 390, 800] };
const nomModele = (m) => MODELES[m] ?? m;
const pc = (a, b) => (b ? Math.round(a / b * 100) + " %" : "–");
const duree = (x) => (x == null || !isFinite(x) ? "–" : x < 60 ? Math.round(x) + " s" : Math.floor(x / 60) + " min " + String(Math.round(x % 60)).padStart(2, "0"));
const cible = (c) => el("span", {}, el("span", { classe: "cible", texte: c }), REPERES[c] || /^z:banniere/.test(c) ? el("span", { classe: "faible", texte: " " + (REPERES[c] ?? "bannière") }) : null);
const rebond = (x) => { if (!x.entrees) return el("span", { classe: "faible", texte: "–" }); const r = (x.entrees - x.engagees) / x.entrees;
  return el("span", { classe: "pastille " + (r > .7 ? "bad" : r > .45 ? "warn" : "ok"), title: nb(x.entrees - x.engagees) + " rebonds sur " + nb(x.entrees) + " entrées" }, Math.round(r * 100) + " %"); };
const adresse = (site, page) => (site.startsWith("wanneer") ? "NL · " : "") + decodeURIComponent(page);
const puces = (cible_, options, actuel, choisir) => $(cible_).replaceChildren(...options.map(([k, l]) => el("button", { classe: "puce", type: "button", "aria-pressed": String(actuel === k), onclick: () => choisir(k) }, l)));
const us = { j: 7, d: null, charge: false, choix: "", app: "o", type: "c", n: 0 };

async function usage() {
  us.charge = true;
  puces("#us-periode", [[7, "7 jours"], [30, "30 jours"]], us.j, (k) => { us.j = k; usage(); });
  if (!us.d) { $("#us-kpis").replaceChildren(...squelette(118, 4)); $("#us-chaleur").replaceChildren(...squelette(320)); }
  try {
    const d = us.d = await local("/pilote/usage?j=" + us.j), t = d.total ?? {}, ap = d.appareils ?? {};
    $("#us-kpis").replaceChildren(
      kpi("oeil", "Pages vues · " + us.j + " jours", nb(t.vues ?? 0), "Ordinateur " + nb(ap.o ?? 0) + " · tablette " + nb(ap.a ?? 0) + " · téléphone " + nb(ap.t ?? 0)),
      kpi("x", "Taux de rebond", pc((t.entrees ?? 0) - (t.engagees ?? 0), t.entrees), nb(t.entrees ?? 0) + " arrivées sur le site"),
      kpi("horloge", "Temps actif par page", duree(t.vues ? t.secondes / t.vues : null), "moyenne, onglet visible et en activité"),
      kpi("livre", "Lu jusqu'en bas", pc(t.d100 ?? 0, t.vues), "75 % de la page : " + pc(t.d75 ?? 0, t.vues) + " · moitié : " + pc(t.d50 ?? 0, t.vues)));
    const sel = $("#us-choix"), mods = d.modeles.filter((m) => m.vues), pages = d.choix ?? [];
    const valeurs = [...mods.map((m) => "m:" + m.modele), ...pages.map((p) => "p:" + p.site + "|" + p.page)];
    if (!valeurs.includes(us.choix)) us.choix = valeurs.includes("m:/produit/*") ? "m:/produit/*" : valeurs[0] ?? "";
    sel.replaceChildren(
      el("optgroup", { label: "Modèles de page (toutes leurs pages)" }, mods.map((m) => el("option", { value: "m:" + m.modele, texte: nomModele(m.modele) + " · " + nb(m.vues) + " vues" }))),
      el("optgroup", { label: "Pages les plus vues" }, pages.map((p) => el("option", { value: "p:" + p.site + "|" + p.page, texte: adresse(p.site, p.page) + " · " + nb(p.vues) + " vues" }))));
    sel.value = us.choix;
    const voir = (site, page) => el("button", { classe: "btn petit fantome", type: "button", title: "Voir sur la carte de chaleur", onclick: () => { us.choix = "p:" + site + "|" + page; sel.value = us.choix; carte(); $("#us-chaleur").scrollIntoView({ behavior: "smooth", block: "center" }); } }, ico("cible"), el("span", { classe: "sr", texte: "Carte" }));
    $("#us-pages").replaceChildren(tableau([["Page"], ["Modèle"], ["Arrivées", "n"], ["Rebond", "n"], ["Temps", "n"], ["Lu à 75 %", "n"], [""]], d.pages.map((x) => [
      lien("https://" + x.site + x.page, el("span", { classe: "coupe", texte: adresse(x.site, x.page) })), nomModele(x.modele), nb(x.entrees), rebond(x), duree(x.secondes / x.vues), pc(x.d75, x.vues), voir(x.site, x.page)]),
      "Pas encore assez d'arrivées : une page apparaît dès 3 arrivées sur la période."));
    $("#us-modeles").replaceChildren(tableau([["Modèle"], ["Pages", "n"], ["Vues", "n"], ["Rebond", "n"], ["Temps", "n"], ["Lu à 75 %", "n"], ["Clics / vue", "n"]], d.modeles.map((x) => [
      el("b", { texte: nomModele(x.modele) }), nb(x.pages), nb(x.vues), rebond(x), duree(x.vues ? x.secondes / x.vues : null), pc(x.d75, x.vues), x.vues ? (x.clics / x.vues).toLocaleString("fr-BE", { maximumFractionDigits: 1 }) : "–"])));
    const maxZ = Math.max(1, ...d.zones.map((z) => z.n));
    $("#us-zones").replaceChildren(tableau([["Élément"], ["Modèle"], ["Clics"], ["Morts", "n"]], d.zones.map((z) => [cible(z.cible), nomModele(z.modele), jauge(z.n, maxZ), z.morts ? nb(z.morts) : el("span", { classe: "faible", texte: "–" })])));
    $("#us-jamais").replaceChildren(tableau([["Élément"], ["Modèle"], ["Affiché", "n"]], d.jamais.map((z) => [cible(z.cible), nomModele(z.modele), nb(z.vues)]), "Rien à signaler : tout ce qui a été affiché a reçu au moins un clic."));
    $("#us-frustrations").replaceChildren(tableau([["Élément"], ["Modèle"], ["Clics morts", "n"], ["Clics rageurs", "n"]], d.frustrations.map((z) => [cible(z.cible), nomModele(z.modele), nb(z.morts), nb(z.rageurs)]), "Aucun clic mort ni rageur sur la période."));
    carte();
  } catch (e) { for (const id of ["#us-kpis", "#us-chaleur", "#us-pages"]) erreur($(id), e); }
}
$("#us-choix").addEventListener("change", (e) => { us.choix = e.target.value; carte(); });

let PAL;
const palette = () => (PAL ??= (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 1; const g = c.getContext("2d"), d = g.createLinearGradient(0, 0, 256, 0);
  [[0, "#2563eb"], [.35, "#22c55e"], [.68, "#facc15"], [1, "#ef4444"]].forEach(([o, x]) => d.addColorStop(o, x)); g.fillStyle = d; g.fillRect(0, 0, 256, 1); return g.getImageData(0, 0, 256, 1).data; })());
function peindre(toile, W, H, c, s) {
  toile.width = W; toile.height = H;
  const g = toile.getContext("2d", { willReadFrequently: true }), max = Math.max(1, ...c.cases.map((x) => x[2])), R = Math.max(26, W / 50 * 1.6);
  for (const [gx, gy, n] of c.cases) { const x = (gx + .5) * W / 50, y = gy * 50 + 25; if (y > H + R) continue;
    const d = g.createRadialGradient(x, y, 0, x, y, R); d.addColorStop(0, "rgba(0,0,0," + (.3 + .7 * n / max) + ")"); d.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = d; g.fillRect(x - R, y - R, 2 * R, 2 * R); }
  if (c.cases.length) { const pal = palette(), img = g.getImageData(0, 0, W, H), p = img.data;
    for (let i = 3; i < p.length; i += 4) { const a = p[i]; if (!a) continue; p[i - 3] = pal[a * 4]; p[i - 2] = pal[a * 4 + 1]; p[i - 1] = pal[a * 4 + 2]; p[i] = Math.min(215, 50 + a); }
    g.putImageData(img, 0, 0); }
  if (!c.vues) return;
  g.font = "600 " + Math.round(13 / s) + "px system-ui, sans-serif"; g.lineWidth = 2 / s;
  [["d25", .25], ["d50", .5], ["d75", .75], ["d100", 1]].forEach(([k, f]) => {
    const y = Math.max(30 / s, Math.min(H - 2, H * f)), t = pc(c.defilement[k], c.vues) + " des vues arrivent ici" + (f === 1 ? " (bas de page)" : "");
    g.setLineDash([8 / s, 6 / s]); g.strokeStyle = "rgba(15,23,42,.8)"; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); g.setLineDash([]);
    const m = g.measureText(t).width; g.fillStyle = "rgba(15,23,42,.88)"; g.fillRect(8 / s, y - 26 / s, m + 16 / s, 22 / s); g.fillStyle = "#fff"; g.fillText(t, 16 / s, y - 10 / s); });
}
async function carte() {
  const n = ++us.n, box = $("#us-chaleur");
  puces("#us-app", Object.entries(APPAREILS).map(([k, [l]]) => [k, l]), us.app, (k) => { us.app = k; carte(); });
  puces("#us-type", [["c", "Tous les clics"], ["m", "Clics morts"], ["r", "Clics rageurs"]], us.type, (k) => { us.type = k; carte(); });
  if (!us.choix) { box.replaceChildren(vide("Pas encore de mesure", "Les premières visites apparaîtront ici quelques minutes après la publication du site.")); $("#us-info").textContent = ""; return; }
  const q = new URLSearchParams({ j: us.j, carte: 1, appareil: us.app, type: us.type }), v = us.choix.slice(2);
  if (us.choix[0] === "m") q.set("modele", v); else { const [site, page] = v.split("|"); q.set("site", site); q.set("page", page); }
  box.replaceChildren(...squelette(320));
  try {
    const c = await local("/pilote/usage?" + q); if (n !== us.n) return;
    const [nomA, W, haut] = APPAREILS[us.app], s = Math.min(1, (box.clientWidth - 2) / W), clics = c.cases.reduce((t, x) => t + x[2], 0);
    $("#us-info").textContent = nb(clics) + " clic" + (clics > 1 ? "s" : "") + " · " + nb(c.vues) + " vue" + (c.vues > 1 ? "s" : "") + " · " + nomA.toLowerCase();
    const fr = el("iframe", { src: c.fond, title: "Aperçu de " + c.fond, sandbox: "allow-same-origin allow-scripts", tabindex: "-1", "aria-hidden": "true", width: String(W), height: String(haut) });
    const toile = el("canvas", { role: "img", "aria-label": "Carte de chaleur : " + nb(clics) + " clics sur " + c.fond }), cadre = el("div", { classe: "cadre" }, fr, toile), boite = el("div", { classe: "boite" }, cadre);
    const attente = el("div", { classe: "attente", texte: "Chargement de " + c.fond + "…" }), taille = (H) => { cadre.style.width = W + "px"; cadre.style.height = H + "px"; cadre.style.transform = "scale(" + s + ")"; boite.style.width = W * s + "px"; boite.style.height = H * s + "px"; };
    taille(haut); box.replaceChildren(boite, attente);
    fr.addEventListener("load", () => setTimeout(() => {
      if (n !== us.n) return;
      let H = haut; try { H = fr.contentDocument.documentElement.scrollHeight || haut; } catch { /* page d'une autre origine */ }
      H = Math.max(haut, Math.min(H, 20000, Math.floor(14e6 / W)));
      fr.height = String(H); taille(H); peindre(toile, W, H, c, s); attente.remove();
    }, 700), { once: true });
  } catch (e) { erreur(box, e); }
}
let attenteCarte; addEventListener("resize", () => { clearTimeout(attenteCarte); attenteCarte = setTimeout(() => { if (us.d && !$("[data-vue=usage]").hidden) carte(); }, 300); });

/* ---------- Ventes bol ---------- */
const STATUT = (s) => { const t = String(s ?? "").toLowerCase();
  if (/reject|cancel|afgekeurd|geannuleerd|refus|annul/.test(t)) return ["bad", "Annulée"];
  if (/accept|approv|goedgekeurd|geaccepteerd|valid|paid|betaald/.test(t)) return ["ok", "Validée"];
  if (/open|pending|wacht|attente/.test(t)) return ["warn", "En cours"];
  return ["neutre", s || "?"]; };
async function ventes() {
  $("#ve-liste").replaceChildren(...squelette(46, 3));
  try {
    const { ventes: v, dernierImport, synchro } = await local("/pilote/bol");
    $("#ve-import").textContent = synchro ? "lu " + ilya(synchro.quand) : dernierImport ? "dernier import " + ilya(dernierImport) : "jamais lu";
    $("#ve-synchro").textContent = !synchro ? "Lecture automatique : clés bol absentes du site." : synchro.etat === "ok"
      ? "Lu automatiquement chez bol (API de rapports) " + ilya(synchro.quand) + " : " + synchro.lignes + " ligne" + (synchro.lignes > 1 ? "s" : "") + " sur 90 jours. Rien à faire."
      : "La lecture automatique a échoué (" + synchro.etat + "). Le dépôt du rapport ci-dessous reste possible.";
    const d30 = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
    const ok = v.filter((x) => STATUT(x.statut)[0] !== "bad"), r30 = ok.filter((x) => x.jour >= d30);
    const somme = (l, f) => Math.round(l.reduce((t, x) => t + (f(x) ?? 0), 0) * 100) / 100;
    TOTAL.bol = somme(r30, (x) => x.commission); total();
    $("#ve-kpis").replaceChildren(
      kpi("panier", "Ventes bol · 30 jours", nb(r30.reduce((t, x) => t + x.quantite, 0)), nb(r30.length) + " commande" + (r30.length > 1 ? "s" : "") + " · " + eur(somme(r30, (x) => x.prix_ttc)) + " TTC"),
      kpi("euro", "Commission · 30 jours", eur(somme(r30, (x) => x.commission)), "estimée, avant retours"),
      kpi("ok", "Commission validée", eur(somme(ok.filter((x) => x.approuve), (x) => x.commission)), "approuvée pour paiement (90 j)"),
      kpi("horloge", "En cours", nb(ok.filter((x) => STATUT(x.statut)[0] === "warn").length), "commandes encore annulables"));
    $("#ve-liste").replaceChildren(tableau([["Date"], ["Produit"], ["Rayon"], ["Prix TTC", "n"], ["Taux", "n"], ["Commission", "n"], ["Statut"]], v.map((x) => { const [c, l] = STATUT(x.statut); return [
      jj(x.jour), el("span", { classe: "coupe", title: x.produit, texte: (x.quantite > 1 ? x.quantite + " × " : "") + x.produit }), el("span", { classe: "faible", texte: x.categorie }),
      eur(x.prix_ttc), x.taux != null ? x.taux + " %" : "–", el("b", { texte: eur(x.commission) }), el("span", { classe: "pastille " + c, title: x.statut }, l)]; }),
      "Aucune commande bol sur 90 jours."));
  } catch (e) { erreur($("#ve-liste"), e); }
}

/* Abonnés Brevo (/pilote/abonnes) : lettre, rappels, alertes, par langue. */
async function abonnes() {
  const c = $("#ch-abo"); c.replaceChildren(...squelette(46, 2));
  try {
    const d = await local("/pilote/abonnes");
    if (d.configure === false) return c.replaceChildren(el("p", { classe: "aide", texte: "Pas encore branché : secret BREVO_API_KEY absent du site." }));
    if (d.erreur) return c.replaceChildren(el("p", { classe: "erreur", texte: "Lecture Brevo impossible : " + d.erreur }));
    $("#ch-abo-maj").textContent = "relevé " + ilya(d.maj);
    c.replaceChildren(el("p", {}, el("b", { texte: nb((d.fr?.lettre ?? 0) + (d.nl?.lettre ?? 0)) + " inscrits à la lettre" })),
      tableau([["Liste"], ["Français", "n"], ["Néerlandais", "n"]], [["Lettre", "lettre"], ["Rappels", "rappels"], ["Alertes de prix", "alertes"]].map(([t, k]) => [el("b", { texte: t }), nb(d.fr?.[k] ?? 0), nb(d.nl?.[k] ?? 0)]), ""));
  } catch (e) { erreur(c, e); }
}

/* Awin en direct (/pilote/awin) : clics, ventes, commissions par annonceur sur 30 jours. */
const TOTAL = {};
async function awinDirect() {
  const c = $("#ve-awin"); c.replaceChildren(...squelette(46, 2));
  try {
    const d = await local("/pilote/awin");
    if (d.configure === false) return c.replaceChildren(el("p", { classe: "aide", texte: "Pas encore branché : secret AWIN_API_TOKEN absent du site (workflow « Secrets des Workers »)." }));
    if (d.erreur) return c.replaceChildren(el("p", { classe: "erreur", texte: "Lecture Awin impossible : " + d.erreur }));
    $("#ve-awin-maj").textContent = "relevé " + ilya(d.maj); TOTAL.awin = d; total();
    c.replaceChildren(
      el("p", {}, el("b", { texte: nb(d.clics) + " clics · " + nb(d.ventes) + " vente" + (d.ventes > 1 ? "s" : "") + " · " + eur(d.commission) }), " · en attente " + eur(d.enAttente) + " · acceptées " + eur(d.acceptees) + " · refusées " + eur(d.refusees)),
      tableau([["Annonceur"], ["Clics", "n"], ["Ventes", "n"], ["Montant", "n"], ["Commission", "n"]], d.parAnnonceur.map((x) => [el("b", { texte: x.nom }), nb(x.clics), nb(x.ventes), eur(x.montant), eur(x.commission)]), "Aucun clic Awin sur 30 jours."));
  } catch (e) { erreur(c, e); }
}

/* Amazon : pas d'API de ventes. Relevés saisis à la main depuis le rapport Partenaires, gardés dans la base privée. */
async function amazon() {
  const c = $("#ve-amazon");
  try {
    const { releves } = await local("/pilote/amazon");
    const dernier = (m) => releves.find((x) => x.magasin === m);
    TOTAL.amazon = ["BE", "FR"].map(dernier).filter(Boolean); total();
    const champ = (n, t, type = "number", v = "") => el("label", { classe: "faible" }, t + " ", el("input", { name: n, type, value: v, step: n === "gains" ? "0.01" : "1", min: "0", required: true, style: "width:8em" }));
    const d30 = new Date(Date.now() - 29 * 864e5).toISOString().slice(0, 10), auj = new Date().toISOString().slice(0, 10);
    const f = el("form", { classe: "pile" },
      el("label", { classe: "faible" }, "Magasin ", (() => { const s = el("select", { name: "magasin" }); s.append(el("option", { value: "BE" }, "Amazon.com.be"), el("option", { value: "FR" }, "Amazon.fr")); return s; })()),
      champ("debut", "Du", "date", d30), champ("fin", "au", "date", auj), champ("clics", "Clics"), champ("articles", "Articles commandés"), champ("gains", "Gains (€)"),
      el("button", { classe: "btn primaire", type: "submit" }, "Enregistrer"));
    f.addEventListener("submit", async (ev) => { ev.preventDefault(); const o = Object.fromEntries(new FormData(f));
      try { await local("/pilote/amazon", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(o) }); toast("Relevé Amazon enregistré"); amazon(); } catch (e) { toast("Enregistrement impossible : " + e.message, true); } });
    c.replaceChildren(
      el("p", { classe: "aide", texte: "Amazon ne donne pas d'API de ventes : recopiez ici les chiffres de « Rapports » (Partenaires), par exemple chaque lundi." }),
      tableau([["Magasin"], ["Période"], ["Clics", "n"], ["Articles", "n"], ["Gains", "n"], ["Saisi"]], releves.map((x) => [el("b", { texte: x.magasin === "FR" ? "Amazon.fr" : "Amazon.com.be" }), jj(x.debut) + " → " + jj(x.fin), nb(x.clics), nb(x.articles), eur(x.gains), ilya(x.saisi)]), "Aucun relevé Amazon saisi."),
      f);
  } catch (e) { erreur(c, e); }
}

/* Total des commissions sur 30 jours : bol (si lu), Awin, Daisycon, Amazon (dernier relevé saisi). */
function total() {
  const l = [["bol", TOTAL.bol], ["Awin", TOTAL.awin?.commission], ["Daisycon", TOTAL.daisycon], ["Amazon", TOTAL.amazon?.length ? TOTAL.amazon.reduce((t, x) => t + x.gains, 0) : undefined]];
  const t = Math.round(l.reduce((s, [, v]) => s + (v ?? 0), 0) * 100) / 100;
  $("#ve-total").replaceChildren(el("p", {}, el("b", { texte: eur(t) + " de commissions" }), " · " + l.map(([k, v]) => k + " " + (v == null ? "–" : eur(v))).join(" · ")),
    el("p", { classe: "aide", texte: "Commissions estimées, avant validation par les annonceurs. Amazon : dernier relevé saisi." }));
}

/* Daisycon en direct (/pilote/daisycon) : programmes et commissions des 30 derniers jours. */
const ETAT_DC = { approved: ["ok", "Accepté"], open: ["warn", "En attente"], disapproved: ["bad", "Refusé"], canceled: ["neutre", "Arrêté"] };
async function daisycon() {
  const c = $("#ve-daisycon"); c.replaceChildren(...squelette(46, 2));
  try {
    const d = await local("/pilote/daisycon");
    $("#ve-daisycon-maj").textContent = d.maj ? "relevé " + ilya(d.maj) : "";
    if (d.configure === false) return c.replaceChildren(el("p", { classe: "aide", texte: "Pas encore branché : il manque les secrets DAISYCON_CLIENT_ID et DAISYCON_CLIENT_SECRET (GitHub, puis workflow « Secrets des Workers »)." }));
    if (!d.connecte) return c.replaceChildren(el("p", { classe: "aide", texte: "Autorisez une fois la lecture de votre compte Daisycon. Vous serez renvoyé ici ensuite." + (d.erreur ? " (" + d.erreur + ")" : "") }),
      el("a", { classe: "btn primaire", href: "/pilote/daisycon?connecter=1" }, "Connecter Daisycon"));
    if (d.erreur) return c.replaceChildren(el("p", { classe: "erreur", texte: "Lecture Daisycon impossible : " + d.erreur }));
    TOTAL.daisycon = d.ventes.commission; total();
    const v = d.ventes, ligne = (x) => [el("b", { texte: x.nom }), nb(x.n), eur(x.enAttente.commission), eur(x.acceptees.commission), eur(x.refusees.commission)];
    c.replaceChildren(
      el("p", {}, el("b", { texte: (d.clics ? nb(d.clics.bruts) + " clic" + (d.clics.bruts > 1 ? "s" : "") + " · " : "") + nb(v.n) + " vente" + (v.n > 1 ? "s" : "") + " · " + eur(v.commission) }), " · en attente " + eur(v.enAttente.commission) + " · acceptées " + eur(v.acceptees.commission) + " · refusées " + eur(v.refusees.commission)),
      tableau([["Programme"], ["Ventes", "n"], ["En attente", "n"], ["Acceptées", "n"], ["Refusées", "n"]], v.parProgramme.map(ligne), "Aucune vente Daisycon sur 30 jours."),
      d.clics ? tableau([["Programme"], ["Clics", "n"], ["Clics uniques", "n"]], d.clics.parProgramme.map((x) => [el("b", { texte: x.nom }), nb(x.bruts), nb(x.uniques)]), "Aucun clic Daisycon sur 30 jours.")
        : el("p", { classe: "aide", texte: "Clics Daisycon indisponibles pour l'instant (statistiques non lues)." }),
      tableau([["Programme"], ["Inscription"], ["Lien"]], d.programmes.map((p) => { const [k, l] = ETAT_DC[p.statut] ?? ["neutre", p.statut || "?"];
        return [el("b", { texte: p.nom }), el("span", { classe: "pastille " + k }, l), p.lien ? el("span", { classe: "faible", texte: p.liensProfonds ? "prêt (liens profonds)" : "prêt" }) : el("span", { classe: "faible", texte: "–" })]; }), "Aucun programme."));
  } catch (e) { erreur(c, e); }
}

/* Lecture du rapport .xlsx dans le navigateur (zip + XML), sans bibliothèque externe. */
async function dezipper(buf, voulu) {
  const u8 = new Uint8Array(buf), dv = new DataView(buf); let e = -1;
  for (let i = u8.length - 22; i >= Math.max(0, u8.length - 70000); i--) if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; }
  if (e < 0) throw new Error("ce n'est pas un fichier .xlsx");
  const n = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true); const fichiers = {};
  for (let k = 0; k < n; k++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const meth = dv.getUint16(p + 10, true), taille = dv.getUint32(p + 20, true), ln = dv.getUint16(p + 28, true), lx = dv.getUint16(p + 30, true), lc = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
    fichiers[new TextDecoder().decode(u8.subarray(p + 46, p + 46 + ln))] = { meth, taille, off }; p += 46 + ln + lx + lc;
  }
  const lire = async (nom) => { const f = fichiers[nom]; if (!f) return null; const d0 = f.off + 30 + dv.getUint16(f.off + 26, true) + dv.getUint16(f.off + 28, true), data = u8.subarray(d0, d0 + f.taille);
    if (f.meth === 0) return new TextDecoder().decode(data);
    if (f.meth !== 8 || typeof DecompressionStream === "undefined") throw new Error("navigateur trop ancien pour lire ce fichier");
    return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text(); };
  return { noms: Object.keys(fichiers), lire };
}
async function lireXlsx(buf) {
  const z = await dezipper(buf), xml = (t) => new DOMParser().parseFromString(t, "application/xml");
  const tous = (d, n) => Array.from(d.getElementsByTagNameNS("*", n));
  const partages = (await z.lire("xl/sharedStrings.xml")) ? tous(xml(await z.lire("xl/sharedStrings.xml")), "si").map((si) => tous(si, "t").map((t) => t.textContent).join("")) : [];
  const feuille = z.noms.filter((x) => /^xl\\/worksheets\\/sheet\\d+\\.xml$/.test(x)).sort()[0]; if (!feuille) throw new Error("feuille introuvable");
  const col = (r) => { let c = 0; for (const ch of r.replace(/\\d+/g, "")) c = c * 26 + ch.charCodeAt(0) - 64; return c - 1; };
  return tous(xml(await z.lire(feuille)), "row").map((row) => { const l = []; for (const c of tous(row, "c")) { const t = c.getAttribute("t"), v = tous(c, "v")[0]?.textContent ?? "";
    l[col(c.getAttribute("r") ?? "A1")] = t === "s" ? partages[Number(v)] ?? "" : t === "inlineStr" ? tous(c, "t").map((x) => x.textContent).join("") : v; } return Array.from(l, (x) => x ?? ""); });
}
function lireCsv(t) {
  const sep = (t.split("\\n")[0].match(/;/g) ?? []).length > (t.split("\\n")[0].match(/,/g) ?? []).length ? ";" : ",", lignes = []; let l = [], c = "", q = false;
  for (let i = 0; i < t.length; i++) { const ch = t[i];
    if (q) { if (ch === '"' && t[i + 1] === '"') { c += '"'; i++; } else if (ch === '"') q = false; else c += ch; }
    else if (ch === '"') q = true; else if (ch === sep) { l.push(c); c = ""; } else if (ch === "\\n") { l.push(c.replace(/\\r$/, "")); lignes.push(l); l = []; c = ""; } else c += ch; }
  if (c || l.length) { l.push(c); lignes.push(l); } return lignes;
}
const jourExcel = (v) => { const s = String(v ?? "").trim(); if (/^\\d{4}-\\d{2}-\\d{2}/.test(s)) return s.slice(0, 10);
  if (/^\\d+(\\.\\d+)?$/.test(s) && +s > 30000) return new Date(Date.UTC(1899, 11, 30) + Math.floor(+s) * 864e5).toISOString().slice(0, 10);
  const m = s.match(/^(\\d{1,2})[-/.](\\d{1,2})[-/.](\\d{4})/); return m ? m[3] + "-" + m[2].padStart(2, "0") + "-" + m[1].padStart(2, "0") : ""; };
async function importer(fichier) {
  const depot = $("#depot"), b = depot.querySelector("b"), avant = b.textContent; b.textContent = "Lecture de " + fichier.name + "…";
  try {
    if (fichier.size > 5e6) throw new Error("fichier trop gros (5 Mo au plus)");
    const lignes = /\\.csv$/i.test(fichier.name) ? lireCsv(await fichier.text()) : await lireXlsx(await fichier.arrayBuffer());
    const tete = (lignes[0] ?? []).map((x) => String(x).trim().toLowerCase()), i = (n) => tete.indexOf(n.toLowerCase());
    if (i("OrderItemId") < 0 || i("OrderDate") < 0 || i("Commission") < 0) throw new Error("ce fichier ne ressemble pas au rapport de commandes bol (colonnes OrderItemId, OrderDate, Commission introuvables)");
    const v = (l, n) => (i(n) >= 0 ? l[i(n)] : "");
    const out = lignes.slice(1).filter((l) => String(v(l, "OrderItemId")).trim()).map((l) => ({ item: String(v(l, "OrderItemId")).trim(), commande: String(v(l, "OrderId")).trim(),
      jour: jourExcel(v(l, "OrderDate")), heure: String(v(l, "OrderDateTime")).trim(), produit: v(l, "ProductTitle"), produitId: v(l, "ProductId"), categorie: v(l, "ChunkName"), lien: v(l, "Name"),
      quantite: v(l, "Quantity"), prixHt: v(l, "PriceExclVat"), prixTtc: v(l, "PriceInclVat"), taux: v(l, "CommissionPercentage"), commission: v(l, "Commission"),
      statut: v(l, "Status"), final: v(l, "StatusFinal"), approuve: v(l, "ApprovedForPayment") }));
    if (!out.length) throw new Error("aucune commande dans ce fichier");
    if (out.length > 500) throw new Error("plus de 500 lignes : exportez une période plus courte");
    b.textContent = "Envoi de " + out.length + " ligne" + (out.length > 1 ? "s" : "") + "…";
    const r = await local("/pilote/bol", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lignes: out }) });
    toast(r.lues + " commande" + (r.lues > 1 ? "s" : "") + " lue" + (r.lues > 1 ? "s" : "") + ", dont " + r.nouvelles + " nouvelle" + (r.nouvelles > 1 ? "s" : "") + (r.ignorees ? " (" + r.ignorees + " ignorée" + (r.ignorees > 1 ? "s" : "") + ")" : "") + ".");
    await Promise.all([ventes(), daisycon(), chiffres()]);
  } catch (e) { toast("Import impossible : " + e.message, true); }
  finally { b.textContent = avant; $("#fichier").value = ""; }
}
$("#fichier").addEventListener("change", (e) => e.target.files[0] && importer(e.target.files[0]));
const depot = $("#depot");
["dragenter", "dragover"].forEach((t) => depot.addEventListener(t, (e) => { e.preventDefault(); depot.classList.add("survol"); }));
["dragleave", "drop"].forEach((t) => depot.addEventListener(t, (e) => { e.preventDefault(); depot.classList.remove("survol"); }));
depot.addEventListener("drop", (e) => e.dataTransfer.files[0] && importer(e.dataTransfer.files[0]));

/* ---------- Démarrage ---------- */
{ const r = new URLSearchParams(location.search).get("daisycon");
  if (r) { toast(r === "ok" ? "Daisycon connecté." : r === "refus" ? "Connexion Daisycon annulée ou expirée : recommencez." : "Daisycon a refusé la connexion : vérifiez l'adresse de retour de l'application.", r !== "ok"); history.replaceState(null, "", location.pathname + location.hash); } }
let charge = 0;
async function tout() {
  const b = $("#actualiser"), i = b.querySelector("svg"); b.disabled = true; i.classList.add("tourne");
  await Promise.allSettled([decisions().then(messages), journal(), chiffres(), ventes(), daisycon(), awinDirect(), abonnes(), amazon(), us.charge ? usage() : null, re.charge ? recherche(true) : null]);
  charge = Date.now(); b.disabled = false; i.classList.remove("tourne");
}
$("#actualiser").addEventListener("click", tout);
document.addEventListener("visibilitychange", () => { if (!document.hidden && Date.now() - charge > 5 * 6e4) tout(); });
montrer(); tout();
</script></body></html>`;

export function onRequestGet() {
  const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));
  return new Response(page(nonce), { headers: {
    "Content-Type": "text/html; charset=utf-8",
    "Content-Security-Policy": `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; connect-src 'self' https://api.github.com; img-src 'self' data:; frame-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
    "X-Frame-Options": "DENY",
  } });
}
