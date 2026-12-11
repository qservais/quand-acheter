// Contrôle automatique des chevauchements et débordements, sur le site construit (out/), avec Playwright.
// npm run verifier:chevauchements  (après npm run construire ; QA_LIMITE suffit pour un essai local).
// Largeurs 320, 390 et 1440 ; pour chaque page : haut et bas de page, éléments fixes, parcours au clavier, menu ouvert.
// Signale :
//  - débordement : un élément visible sort de l'écran sans conteneur défilant qui permette de l'atteindre (Galaxy S25 : pastille hors écran) ;
//  - recouvert : une commande (lien, bouton, champ) cachée par un élément fixe (bouton flottant, encart) hors des barres du haut et du bas ;
//  - fixes : deux éléments fixes qui se recouvrent (bouton flottant sur l'encart) ;
//  - focus : l'élément qui a le focus clavier est hors écran ou caché par un élément fixe (WCAG 2.4.11) ;
//  - menu : pas de fermeture visible, focus qui sort du menu, toucher dehors qui suit un lien, Échap sans effet.
// Rien ne sort de la machine : seul le serveur local répond ; tout autre hôte, /api/clic, /api/usage et l'assistant IA sont coupés.
// Options : BASE=http://localhost:4801 (site déjà servi, sinon out/ est servi ici), PAGES="/,/produit/…/" (chemins séparés par des virgules).
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
function playwright() {
  try { return require("playwright"); } catch {}
  try { return require(require.resolve("playwright", { paths: [execSync("npm root -g", { encoding: "utf8" }).trim()] })); } catch {}
  console.error("Playwright introuvable : npm i -g playwright && npx playwright install chromium"); process.exit(2);
}
const OUT = path.resolve("out");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2", ".ico": "image/x-icon", ".txt": "text/plain", ".xml": "application/xml" };
function servir() {
  if (!fs.existsSync(path.join(OUT, "index.html"))) { console.error("out/index.html manquant : lancer d'abord npm run construire."); process.exit(2); }
  const s = http.createServer((q, r) => {
    if (q.method !== "GET" && q.method !== "HEAD") { r.writeHead(204).end(); return; }
    let p = decodeURIComponent(new URL(q.url, "http://x").pathname); if (p.endsWith("/")) p += "index.html";
    const f = path.join(OUT, p); if (!f.startsWith(OUT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404, { "Content-Type": "text/html" }).end(fs.existsSync(path.join(OUT, "404.html")) ? fs.readFileSync(path.join(OUT, "404.html")) : ""); return; }
    r.writeHead(200, { "Content-Type": TYPES[path.extname(f)] ?? "application/octet-stream" }); fs.createReadStream(f).pipe(r);
  });
  return new Promise((ok) => s.listen(0, "127.0.0.1", () => ok(s)));
}
// Fiches de référence des audits (variantes longues) ; à défaut, la première fiche du rayon smartphones construite.
const FICHES = ["samsung-galaxy-s25-128-go-argent-5g-958942", "apple-iphone-16-128-go-noir-952114", "sonos-ace-noir-948054"];
function pagesParDefaut() {
  const ok = (p) => fs.existsSync(path.join(OUT, p, "index.html"));
  const l = ["/", "/meilleur-moment-pour-acheter/televiseurs/", "/meilleur-moment-pour-acheter/smartphones/", "/black-friday/", "/mes-produits/", "/comparer/"].filter((p) => ok(p.slice(1)));
  const f = FICHES.filter((s) => ok(`produit/${s}`)).map((s) => `/produit/${s}/`);
  if (!f.length && fs.existsSync(path.join(OUT, "produit"))) f.push(`/produit/${fs.readdirSync(path.join(OUT, "produit"))[0]}/`);
  return [...l, ...f];
}

// ---------- Mesures dans la page ----------
const MESURE = () => {
  const vw = document.documentElement.clientWidth, vh = innerHeight, Q = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[tabindex]:not([tabindex="-1"])';
  const nom = (e) => { if (!e) return "?"; const t = (e.getAttribute("aria-label") || e.textContent || e.getAttribute("alt") || "").replace(/\s+/g, " ").trim().slice(0, 40); return `${e.tagName.toLowerCase()}${e.id ? "#" + e.id : ""}${typeof e.className === "string" && e.className ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : ""}${t ? ` « ${t} »` : ""}`; };
  const vis = (e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true });
  const pos = (e) => getComputedStyle(e).position;
  const fixe = (e) => { for (let x = e; x && x !== document.documentElement; x = x.parentElement) { const p = pos(x); if (p === "fixed" || p === "sticky") return x; if (x.matches(":popover-open,dialog[open]")) return x; } return null; };
  // Barres du haut et du bas (en-tête collant, onglets, barre d'achat, encart empilé dessus) : ce qui défile dessous est normal.
  const larges = [...document.querySelectorAll("body *")].filter((e) => { const p = pos(e); if (p !== "fixed" && p !== "sticky") return false; if (!vis(e)) return false; const r = e.getBoundingClientRect(); return r.width >= vw * 0.6 && r.height > 0 && r.height < vh * 0.6; }).map((e) => e.getBoundingClientRect());
  let haut = 0; for (const r of larges.filter((r) => r.top < vh * 0.25).sort((a, b) => a.top - b.top)) if (r.top <= haut + 24) haut = Math.max(haut, r.bottom);
  let bas = vh; for (const r of larges.filter((r) => r.bottom > vh * 0.6).sort((a, b) => b.bottom - a.bottom)) if (r.bottom >= bas - 24) bas = Math.min(bas, r.top);
  const pb = [];
  // 1. Débordement : élément visible hors écran, sans conteneur défilant (lui-même à l'écran) ni découpe volontaire (hors html et body).
  const sorti = new Set();
  for (const e of document.querySelectorAll("body *")) {
    if (e.closest("svg,[hidden],dialog:not([open]),[popover]:not(:popover-open),.sr,[aria-hidden=true]") || !vis(e)) continue;
    const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || (r.right <= vw + 1 && r.left >= -1)) continue;
    // Rangé volontairement hors écran à gauche (lien « Aller au contenu » tant qu'il n'a pas le focus) : pas un débordement.
    if (r.right <= 0 && /^(absolute|fixed)$/.test(pos(e))) continue;
    let ok = false;
    for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) {
      const s = getComputedStyle(a), ox = s.overflowX, ar = a.getBoundingClientRect();
      if ((ox === "auto" || ox === "scroll") && a.scrollWidth > a.clientWidth + 1 && ar.right <= vw + 1 && ar.left >= -1) { ok = true; break; }
      if ((ox === "auto" || ox === "scroll") && a.scrollWidth <= a.clientWidth + 1 && ar.right <= vw + 1 && ar.left >= -1) { ok = true; break; }
      if ((ox === "hidden" || ox === "clip") && (ar.right <= vw + 1 && ar.left >= -1)) { ok = true; break; }
      if (s.position === "fixed" && (ar.right <= vw + 1 && ar.left >= -1) && (ox !== "visible")) { ok = true; break; }
    }
    if (ok || [...sorti].some((p) => p.contains(e))) continue;
    sorti.add(e); pb.push({ t: "débordement", m: `${nom(e)} sort de l'écran (x ${Math.round(r.left)}–${Math.round(r.right)} pour ${vw} px)` });
  }
  const doc = document.documentElement.scrollWidth; if (doc > vw + 1) pb.push({ t: "débordement", m: `page plus large que l'écran : ${doc} px pour ${vw} px` });
  // 2. Commandes cachées par un élément fixe, hors des barres.
  const vus = new Set();
  for (const e of document.querySelectorAll(Q)) {
    if (e.closest("[inert],[hidden],dialog:not([open]),[popover]:not(:popover-open)") || !vis(e)) continue;
    const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.bottom <= 0 || r.top >= vh || r.right <= 0 || r.left >= vw) continue;
    const x = Math.min(Math.max(r.left + r.width / 2, 1), vw - 1), y = Math.min(Math.max(r.top + r.height / 2, 1), vh - 1);
    if (y <= haut || y >= bas) continue;
    const h = document.elementFromPoint(x, y); if (!h || e.contains(h) || h.contains(e)) continue;
    const f = fixe(h); if (!f || f.contains(e)) continue;
    const k = nom(f) + "|" + nom(e); if (vus.has(k)) continue; vus.add(k);
    pb.push({ t: "recouvert", m: `${nom(e)} caché par ${nom(f)} (${Math.round(x)}, ${Math.round(y)})` });
  }
  // 3. Éléments fixes qui se recouvrent entre eux (hors barres larges et couches plein écran).
  const fx = [...document.querySelectorAll("body *")].filter((e) => pos(e) === "fixed" && vis(e) && !e.matches(":popover-open,dialog[open]") && !e.closest("[popover]:not(:popover-open),dialog:not([open])")).map((e) => ({ e, r: e.getBoundingClientRect() })).filter(({ r }) => r.width > 4 && r.height > 4 && r.width < vw * 0.98 && r.bottom > 0 && r.top < vh);
  for (let i = 0; i < fx.length; i++) for (let j = i + 1; j < fx.length; j++) {
    const a = fx[i], b = fx[j]; if (a.e.contains(b.e) || b.e.contains(a.e)) continue;
    const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), hh = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
    if (w > 4 && hh > 4) pb.push({ t: "fixes", m: `${nom(a.e)} et ${nom(b.e)} se recouvrent (${Math.round(w)}×${Math.round(hh)} px)` });
  }
  return pb;
};
// Focus : hors écran, ou centre caché par un élément fixe qui ne le contient pas.
const FOCUS = () => {
  const e = document.activeElement; if (!e || e === document.body || e === document.documentElement) return null;
  const vw = document.documentElement.clientWidth, vh = innerHeight, r = e.getBoundingClientRect();
  const nom = `${e.tagName.toLowerCase()}${e.id ? "#" + e.id : ""}${typeof e.className === "string" && e.className ? "." + e.className.trim().split(/\s+/)[0] : ""} « ${(e.getAttribute("aria-label") || e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40)} »`;
  // Champs masqués visuellement (boutons radio .sr de 1 px) : leur focus se voit sur l'étiquette, contrôlée ailleurs.
  if (r.width <= 2 || r.height <= 2) return null;
  if (r.right <= 0 || r.left >= vw || r.bottom <= 0 || r.top >= vh) return `${nom} a le focus hors écran (${Math.round(r.left)}, ${Math.round(r.top)})`;
  const pts = [[r.left + r.width / 2, r.top + r.height / 2], [r.left + 3, r.top + 3], [r.right - 3, r.bottom - 3]].map(([x, y]) => [Math.min(Math.max(x, 1), vw - 1), Math.min(Math.max(y, 1), vh - 1)]);
  const cache = pts.every(([x, y]) => { const h = document.elementFromPoint(x, y); return h && !e.contains(h) && !h.contains(e); });
  if (!cache) return null;
  const h = document.elementFromPoint(pts[0][0], pts[0][1]);
  return `${nom} a le focus mais est caché par ${h.tagName.toLowerCase()}${typeof h.className === "string" && h.className ? "." + h.className.trim().split(/\s+/)[0] : ""}`;
};

async function attendre(page) { await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {}); await page.waitForTimeout(500); }
async function bas(page) { await page.evaluate(async () => { for (let i = 0; i < 40; i++) { scrollBy(0, innerHeight); await new Promise((r) => setTimeout(r, 40)); } scrollTo(0, document.documentElement.scrollHeight); }); await page.waitForTimeout(500); }

// Clic sur l'ouvreur du menu : si un élément passe devant (lien « Aller au contenu » resté focalisé, panneau de suggestions), on clique l'élément
// lui-même plutôt que de laisser Playwright attendre 30 s et arrêter tout le contrôle.
async function cliquer(h) { try { await h.click({ timeout: 3000 }); } catch { await h.evaluate((b) => b.click()); } }
// Focus rendu à la page : un champ de recherche focalisé masque la barre d'onglets et garde ses suggestions ouvertes (faux « aucun bouton Menu »).
async function repos(page) { await page.evaluate(() => { const a = document.activeElement; if (a && a !== document.body) a.blur(); }); await page.waitForTimeout(150); }

async function menu(page, w, url) {
  const pb = [];
  await repos(page);
  const ouvreur = await page.evaluateHandle(() => [...document.querySelectorAll('[popovertarget="menu"]:not([popovertargetaction="hide"])')].find((b) => b.checkVisibility() && b.getBoundingClientRect().width > 0) ?? null);
  if (!(await ouvreur.evaluate((b) => !!b))) return [{ t: "menu", m: "aucun bouton Menu visible" }];
  await cliquer(ouvreur.asElement()); await page.waitForTimeout(450);
  if (!(await page.evaluate(() => document.getElementById("menu")?.matches(":popover-open")))) return [{ t: "menu", m: "le menu ne s'ouvre pas" }];
  // Fermeture visible : un bouton qui ferme le menu (ou le bouton Menu de la barre d'onglets), à l'écran, au moins 44 px.
  const croix = await page.evaluate(() => [...document.querySelectorAll('[popovertarget="menu"]')].filter((b) => { const r = b.getBoundingClientRect(); return b.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && r.width >= 44 && r.height >= 44 && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= document.documentElement.clientWidth && (() => { const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return h && (b.contains(h) || h === b); })(); }).length);
  if (!croix) pb.push({ t: "menu", m: "menu ouvert sans bouton de fermeture visible" });
  pb.push(...(await page.evaluate(MESURE)).filter((p) => p.t === "débordement"));
  // Focus gardé dans le menu (ou la barre d'onglets, qui sert à le fermer) et jamais caché.
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press("Tab");
    const r = await page.evaluate(() => { const e = document.activeElement, m = document.getElementById("menu"); return { dedans: !e || e === document.body || m.contains(e) || !!e.closest(".tabbar"), nom: e ? `${e.tagName.toLowerCase()}${e.id ? "#" + e.id : ""}.${e.className}` : "" }; });
    if (!r.dedans) { pb.push({ t: "menu", m: `focus sorti du menu après ${i + 1} Tab : ${r.nom.slice(0, 60)}` }); break; }
    const f = await page.evaluate(FOCUS); if (f) { pb.push({ t: "menu", m: `après ${i + 1} Tab : ${f}` }); break; }
  }
  // Toucher dehors : ferme le menu sans suivre de lien. On vise un lien hors du menu (bandeau, barre d'achat), sinon un coin hors du menu.
  const cible = await page.evaluate(() => { const m = document.getElementById("menu").getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = innerHeight;
    const pts = []; for (let y = 2; y < vh; y += 8) for (const x of [vw / 2, 20, vw - 20]) if (y < m.top || y > m.bottom || x < m.left || x > m.right) pts.push([x, y]);
    const lien = pts.find(([x, y]) => { const h = document.elementFromPoint(x, y); return h && h.closest("a[href]") && !h.closest("#menu,.tabbar"); });
    return lien ?? pts.find(([x, y]) => { const h = document.elementFromPoint(x, y); return h && !h.closest("#menu,.tabbar"); }) ?? null; });
  if (cible) {
    const avant = page.url(), pages = page.context().pages().length;
    await page.mouse.click(cible[0], cible[1]); await page.waitForTimeout(500);
    const ouvert = await page.evaluate(() => document.getElementById("menu")?.matches(":popover-open"));
    if (page.url() !== avant || page.context().pages().length > pages) pb.push({ t: "menu", m: `toucher dehors en (${Math.round(cible[0])}, ${Math.round(cible[1])}) a suivi un lien` });
    else if (ouvert) pb.push({ t: "menu", m: `toucher dehors en (${Math.round(cible[0])}, ${Math.round(cible[1])}) ne ferme pas le menu` });
    if (page.url() !== avant) { await page.goto(url); await attendre(page); }
  }
  // Échap.
  if (!(await page.evaluate(() => document.getElementById("menu")?.matches(":popover-open")))) { await cliquer(ouvreur.asElement()).catch(() => {}); await page.waitForTimeout(400); }
  await page.keyboard.press("Escape"); await page.waitForTimeout(300);
  if (await page.evaluate(() => document.getElementById("menu")?.matches(":popover-open"))) pb.push({ t: "menu", m: "Échap ne ferme pas le menu" });
  return pb;
}

async function clavier(page) {
  const pb = new Set();
  await page.evaluate(() => { scrollTo(0, 0); document.activeElement?.blur(); });
  for (let i = 0; i < 80; i++) { await page.keyboard.press("Tab"); await page.waitForTimeout(30); const f = await page.evaluate(FOCUS); if (f) pb.add(f); }
  return [...pb].map((m) => ({ t: "focus", m }));
}

const { chromium } = playwright();
const serveur = process.env.BASE ? null : await servir();
const BASE = process.env.BASE ?? `http://127.0.0.1:${serveur.address().port}`;
const PAGES = process.env.PAGES ? process.env.PAGES.split(",") : pagesParDefaut();
const LARGEURS = (process.env.LARGEURS ?? "320,390,1440").split(",").map(Number);
const navigateur = await chromium.launch();
const tous = [];
for (const w of LARGEURS) {
  const mobile = w < 761;
  const ctx = await navigateur.newContext({ viewport: { width: w, height: mobile ? 844 : 900 }, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile, reducedMotion: "reduce", serviceWorkers: "block" });
  const local = new URL(BASE).host;
  await ctx.route("**/*", (r) => { const u = new URL(r.request().url());
    if (u.host !== local) return r.abort();
    if (/^\/api\/(clic|usage|alerte|rappel|assistant-ia|push)/.test(u.pathname) && r.request().method() !== "GET") return r.fulfill({ status: 204, body: "" });
    if (u.pathname.startsWith("/api/assistant-ia")) return r.fulfill({ status: 503, body: "" });
    return r.continue(); });
  // « Mes produits » rempli (3 fiches), encart lettre déjà fermé (testé à part), aucune annonce.
  await ctx.addInitScript((fiches) => { try { if (!localStorage.getItem("qa-suivis")) localStorage.setItem("qa-suivis", JSON.stringify(fiches.map((s, i) => ({ s, p: 500 + i, d: new Date(Date.now() - 864e5 * 3).toISOString() })))); } catch {} }, FICHES);
  const page = await ctx.newPage();
  for (const url of PAGES) {
    const r = await page.goto(BASE + url); if (!r || r.status() >= 400) { tous.push({ w, url, t: "page", m: `HTTP ${r?.status()}` }); continue; }
    await attendre(page);
    for (const p of await page.evaluate(MESURE)) tous.push({ w, url, ou: "haut", ...p });
    for (const p of await clavier(page)) tous.push({ w, url, ou: "clavier", ...p });
    await repos(page);
    await bas(page);
    for (const p of await page.evaluate(MESURE)) tous.push({ w, url, ou: "bas", ...p });
    await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(200);
    for (const p of await menu(page, w, BASE + url)) tous.push({ w, url, ou: "menu", ...p });
  }
  // Encart de la lettre affiché (2e page de la visite) : ni sur une commande, ni sur un bouton flottant, ni sur le focus.
  for (const url of PAGES.slice(0, 2)) {
    await page.goto(BASE + url); await page.evaluate(() => { try { sessionStorage.setItem("qa-encart-pages", "3"); sessionStorage.removeItem("qa-encart"); localStorage.removeItem("qa-encart-ferme"); } catch {} });
    await page.goto(BASE + url); await attendre(page); await page.waitForTimeout(5600);
    if (!(await page.evaluate(() => !!document.querySelector(".enc:not([data-cache])")))) continue;
    for (const p of await page.evaluate(MESURE)) tous.push({ w, url, ou: "encart", ...p });
    for (const p of await clavier(page)) tous.push({ w, url, ou: "encart+clavier", ...p });
    await repos(page);
    await bas(page);
    for (const p of await page.evaluate(MESURE)) tous.push({ w, url, ou: "encart+bas", ...p });
    await page.evaluate(() => { try { localStorage.setItem("qa-encart-ferme", JSON.stringify({ n: 1, j: Date.now() + 864e5 })); } catch {} });
  }
  await ctx.close();
}
await navigateur.close(); serveur?.close();
const vus = new Set(), uniques = tous.filter((p) => { const k = `${p.w}|${p.url}|${p.t}|${p.m}`; if (vus.has(k)) return false; vus.add(k); return true; });
for (const p of uniques) console.log(`✗ ${p.w}px ${p.url} [${p.ou ?? "-"}] ${p.t} : ${p.m}`);
if (process.env.JSON) fs.writeFileSync(process.env.JSON, JSON.stringify(uniques, null, 1));
console.log(uniques.length ? `\n${uniques.length} problème(s) sur ${PAGES.length} pages × ${LARGEURS.length} largeurs.` : `\nAucun chevauchement ni débordement (${PAGES.length} pages × ${LARGEURS.length} largeurs).`);
process.exit(uniques.length ? 1 : 0);
