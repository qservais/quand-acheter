// Mesure d'usage anonyme, « à la Hotjar » sans cookie : public/usage.js envoie à la sortie de chaque page vue
// { p: page, a: appareil, v: vue, e: entrée sur le site, g: visite engagée, s: paliers de défilement, t: secondes actives, c: clics, i: éléments cliquables,
//   u: utm_source d'un de nos messages ou de l'extension Chrome, m: mode application, x: entrée sans site d'origine } (u, m, x seulement avec e ou g).
// Rien qui identifie la personne : ni cookie, ni stockage sur l'appareil, ni identifiant, ni adresse IP (seule une empreinte horaire limite les abus).
// Tout est agrégé dès l'écriture (compteurs par jour, page et case de grille de 2 % × 50 px) dans la base D1 « CLICS », et effacé après 90 jours.
// Rebond : une entrée sur le site (venue d'ailleurs) sans clic et avec moins de 10 secondes d'activité.
// Provenance des entrées (usage_entrees), pour mesurer le retour des visiteurs : chaque entrée compte pour UNE seule source, par priorité :
// lien d'un de nos messages (utm_source alerte, push, lettre ou brevo) ou de l'extension Chrome (utm_source extension), sinon mode application, sinon « directe » (sans site d'origine :
// favori, adresse tapée, lien ouvert depuis une application). Les sources s'additionnent donc sans double compte. Les entrées venues
// d'un autre site (moteur de recherche, lien) n'y sont pas. « engagees » : paquet g reçu avec la même source.
// Pays des entrées (usage_pays) : toutes les entrées sur le site comptées par jour, site et code pays à 2 lettres donné par Cloudflare (« XX » sinon).
// Seulement ce code et un compteur : ni adresse IP, ni ville, ni identifiant.
// Événements d'interface (paquet { p, a, f } envoyé seul par src/lib/encart.ts) : affichages et fermetures de l'encart de la lettre,
// comptés par jour et par site dans la table « fidelite » (la même que les alertes et les notifications), lue par le pilote.
// Robots écartés sans rien écrire : User-Agent de robot (robot() de clic.js) ou requête venue d'un grand hébergeur (ASN donné par Cloudflare, voir NUAGES).
import { SEGMENTS } from "../../config/adresses-nl.mjs";
import { robot } from "./clic.js";
const MAX_OCTETS = 8000, MAX_IP = 240, MAX_JOUR = 80000, GARDE = 90;
const fini = () => new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
// Grands hébergeurs / nuages (numéro de système autonome, request.cf.asn) : les visiteurs réels n'en viennent pas, les robots qui exécutent
// le JavaScript si. Ni Cloudflare (WARP) ni Akamai 20940 (iCloud Private Relay) : ce sont de vrais visiteurs. Rien n'est stocké.
export const NUAGES = new Set([
  15169, 396982, // Google (dont Google Cloud)
  16509, 14618, // Amazon (AWS)
  8075, // Microsoft (Azure)
  14061, // DigitalOcean
  16276, // OVH
  24940, // Hetzner
  45102, // Alibaba
  132203, // Tencent
  31898, // Oracle
  63949, // Linode (Akamai)
]);
export const nuage = (cf) => NUAGES.has(Number(cf?.asn));
export const TABLES = [
  `CREATE TABLE IF NOT EXISTS usage_pages (jour TEXT NOT NULL, site TEXT NOT NULL, page TEXT NOT NULL, modele TEXT NOT NULL, appareil TEXT NOT NULL,
    vues INTEGER NOT NULL DEFAULT 0, entrees INTEGER NOT NULL DEFAULT 0, engagees INTEGER NOT NULL DEFAULT 0, secondes INTEGER NOT NULL DEFAULT 0,
    d25 INTEGER NOT NULL DEFAULT 0, d50 INTEGER NOT NULL DEFAULT 0, d75 INTEGER NOT NULL DEFAULT 0, d100 INTEGER NOT NULL DEFAULT 0,
    clics INTEGER NOT NULL DEFAULT 0, morts INTEGER NOT NULL DEFAULT 0, rageurs INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (jour, site, page, appareil))`,
  `CREATE TABLE IF NOT EXISTS usage_clics (jour TEXT NOT NULL, site TEXT NOT NULL, page TEXT NOT NULL, modele TEXT NOT NULL, appareil TEXT NOT NULL,
    gx INTEGER NOT NULL, gy INTEGER NOT NULL, cible TEXT NOT NULL, type TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (jour, site, page, appareil, gx, gy, cible, type))`,
  "CREATE INDEX IF NOT EXISTS usage_clics_modele ON usage_clics (modele, jour)",
  `CREATE TABLE IF NOT EXISTS usage_elements (jour TEXT NOT NULL, site TEXT NOT NULL, modele TEXT NOT NULL, cible TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (jour, site, modele, cible))`,
  "CREATE TABLE IF NOT EXISTS usage_jour (jour TEXT PRIMARY KEY, n INTEGER NOT NULL)",
  `CREATE TABLE IF NOT EXISTS usage_entrees (jour TEXT NOT NULL, site TEXT NOT NULL, source TEXT NOT NULL, entrees INTEGER NOT NULL DEFAULT 0,
    engagees INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (jour, site, source))`,
  `CREATE TABLE IF NOT EXISTS usage_pays (jour TEXT NOT NULL, site TEXT NOT NULL, pays TEXT NOT NULL, entrees INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (jour, site, pays))`,
];
export const INTERFACE = ["encart-vu", "encart-ferme"];
const FIDELITE = "CREATE TABLE IF NOT EXISTS fidelite (jour TEXT NOT NULL, site TEXT NOT NULL, evenement TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (jour, site, evenement))";
export const UTM = ["alerte", "push", "lettre", "brevo", "extension", "gta6secretmap"], PROVENANCES = [...UTM, "application", "directe"];
export const provenance = (b) => (UTM.includes(b.u) ? b.u : b.m === 1 ? "application" : b.x === 1 ? "directe" : null);
let pret = false;
export async function preparer(db) { if (!pret) { await db.batch(TABLES.map((t) => db.prepare(t))); pret = true; } }

// Modèle de page : premier dossier de l'adresse (en français, les deux sites ont la même mise en page), « /* » s'il y a une suite.
const FR = Object.fromEntries(Object.entries(SEGMENTS).map(([fr, nl]) => [nl, fr]));
const CONNUS = new Set([...Object.keys(SEGMENTS), "cyber-monday", "contact", "robot"]);
export function modele(page) {
  const s = page.split("/").filter(Boolean); if (!s.length) return "/";
  const d = FR[s[0]] ?? s[0]; if (!CONNUS.has(d)) return "autre";
  return "/" + d + "/" + (s.length > 1 ? "*" : "");
}
export function normaliser(p) {
  let x = String(p ?? "").toLowerCase().replace(/\/index\.html$/, "/").replace(/\/{2,}/g, "/");
  if (!/^\/[\w\-/.%]{0,180}$/.test(x) || x.includes("..")) return null;
  if (!x.endsWith("/") && !/\.\w{2,5}$/.test(x)) x += "/";
  return x;
}

async function tropDeDemandes(request) {
  const ip = request.headers.get("CF-Connecting-IP") ?? "", heure = new Date().toISOString().slice(0, 13);
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`usage|${heure}|${ip}`)), h = [...new Uint8Array(b)].slice(0, 12).map((x) => x.toString(16).padStart(2, "0")).join("");
  const k = new Request(`${new URL(request.url).origin}/api/usage-ip/${h}`), n = Number(await (await caches.default.match(k))?.text()) || 0;
  if (n >= MAX_IP) return true;
  await caches.default.put(k, new Response(String(n + 1), { headers: { "Cache-Control": "public, max-age=3600" } })); return false;
}

const CIBLE = /^[\w#.:= -]{1,60}$/, ent = (x, max) => (Number.isInteger(x) && x >= 0 && x <= max ? x : null);
export async function onRequestPost({ request, env, waitUntil }) {
  try {
    if (robot(request.headers.get("User-Agent")) || nuage(request.cf)) return fini();
    const db = env.CLICS, u = new URL(request.url); if (!db) return fini();
    const o = request.headers.get("Origin"), s = request.headers.get("Sec-Fetch-Site");
    if ((o && o !== u.origin) || (s && s !== "same-origin")) return fini();
    if (Number(request.headers.get("Content-Length") ?? 0) > MAX_OCTETS) return fini();
    const t = await request.text(); if (t.length > MAX_OCTETS) return fini();
    const b = JSON.parse(t); if (!b || typeof b !== "object" || Array.isArray(b)) return fini();
    const page = normaliser(b.p), app = ["t", "a", "o"].includes(b.a) ? b.a : null; if (!page || !app) return fini();
    if (b.f !== undefined) {
      if (!INTERFACE.includes(b.f) || await tropDeDemandes(request)) return fini();
      const jour = new Date().toISOString().slice(0, 10), site = u.hostname.replace(/^www\./, "");
      if ((await db.prepare("SELECT n FROM usage_jour WHERE jour = ?").bind(jour).first("n").catch(() => 0)) >= MAX_JOUR) return fini();
      await db.batch([db.prepare(FIDELITE), db.prepare("INSERT INTO fidelite (jour, site, evenement, n) VALUES (?, ?, ?, 1) ON CONFLICT(jour, site, evenement) DO UPDATE SET n = n + 1").bind(jour, site, b.f)]);
      return fini();
    }
    const vue = b.v === 1 ? 1 : 0, entree = vue && b.e === 1 ? 1 : 0, engagee = b.g === 1 ? 1 : 0, paliers = ent(b.s, 15) ?? 0, sec = ent(b.t, 1800) ?? 0;
    const clics = (Array.isArray(b.c) ? b.c : []).slice(0, 60).filter((c) => Array.isArray(c) && ent(c[0], 49) !== null && ent(c[1], 399) !== null
      && typeof c[2] === "string" && CIBLE.test(c[2]) && ["c", "m", "r"].includes(c[3]) && ent(c[4], 50));
    const elements = [...new Set((Array.isArray(b.i) ? b.i : []).filter((c) => typeof c === "string" && CIBLE.test(c)))].slice(0, 50);
    const src = entree || engagee ? provenance(b) : null, pays = /^[A-Z0-9]{2}$/.test(request.cf?.country ?? "") ? request.cf.country : "XX";
    if (!vue && !engagee && !paliers && !sec && !clics.length && !elements.length) return fini();
    if (await tropDeDemandes(request)) return fini();
    await preparer(db);
    const jour = new Date().toISOString().slice(0, 10), site = u.hostname.replace(/^www\./, ""), mod = modele(page);
    if ((await db.prepare("SELECT n FROM usage_jour WHERE jour = ?").bind(jour).first("n")) >= MAX_JOUR) return fini();
    const somme = (q) => clics.filter((c) => c[3] === q).reduce((t, c) => t + c[4], 0), bit = (k) => (paliers >> k) & 1;
    const q = [
      db.prepare("INSERT INTO usage_jour (jour, n) VALUES (?, 1) ON CONFLICT(jour) DO UPDATE SET n = n + 1").bind(jour),
      db.prepare(`INSERT INTO usage_pages (jour, site, page, modele, appareil, vues, entrees, engagees, secondes, d25, d50, d75, d100, clics, morts, rageurs)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(jour, site, page, appareil) DO UPDATE SET vues = vues + excluded.vues,
        entrees = entrees + excluded.entrees, engagees = engagees + excluded.engagees, secondes = secondes + excluded.secondes, d25 = d25 + excluded.d25,
        d50 = d50 + excluded.d50, d75 = d75 + excluded.d75, d100 = d100 + excluded.d100, clics = clics + excluded.clics, morts = morts + excluded.morts, rageurs = rageurs + excluded.rageurs`)
        .bind(jour, site, page, mod, app, vue, entree, engagee, sec, bit(0), bit(1), bit(2), bit(3), somme("c") + somme("m"), somme("m"), somme("r")),
      ...clics.map((c) => db.prepare(`INSERT INTO usage_clics (jour, site, page, modele, appareil, gx, gy, cible, type, n) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(jour, site, page, appareil, gx, gy, cible, type) DO UPDATE SET n = n + excluded.n`).bind(jour, site, page, mod, app, c[0], c[1], c[2], c[3], c[4])),
      ...elements.map((c) => db.prepare(`INSERT INTO usage_elements (jour, site, modele, cible, n) VALUES (?, ?, ?, ?, 1)
        ON CONFLICT(jour, site, modele, cible) DO UPDATE SET n = n + 1`).bind(jour, site, mod, c)),
      ...(src ? [db.prepare(`INSERT INTO usage_entrees (jour, site, source, entrees, engagees) VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(jour, site, source) DO UPDATE SET entrees = entrees + excluded.entrees, engagees = engagees + excluded.engagees`).bind(jour, site, src, entree, engagee)] : []),
      ...(entree ? [db.prepare(`INSERT INTO usage_pays (jour, site, pays, entrees) VALUES (?, ?, ?, 1)
        ON CONFLICT(jour, site, pays) DO UPDATE SET entrees = entrees + 1`).bind(jour, site, pays)] : []),
    ];
    await db.batch(q);
    // De temps en temps, on efface ce qui a plus de 90 jours.
    if (Math.random() < 0.01) {
      const limite = new Date(Date.now() - GARDE * 864e5).toISOString().slice(0, 10);
      const purge = db.batch(["usage_pages", "usage_clics", "usage_elements", "usage_jour", "usage_entrees", "usage_pays"].map((x) => db.prepare(`DELETE FROM ${x} WHERE jour < ?`).bind(limite)));
      if (waitUntil) waitUntil(purge.catch(() => {})); else await purge;
    }
  } catch { /* une mesure perdue ne doit jamais gêner la visite */ }
  return fini();
}
