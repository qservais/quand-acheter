// Compte les clics vers les marchands. Rien qui identifie la personne : ni cookie, ni adresse IP, ni navigateur.
// Une ligne par clic : jour, site, page, marchand, endroit du bouton. Base D1 « CLICS » ; sans elle, ne fait rien.
// MAX_JOUR : par site (quandacheter.com, wanneerkopen.com).
// À côté, un total par jour, version, pays, appareil, marchand et zone (table clics_pays), sans les requêtes venues des grands hébergeurs (nuages.js) ni les visiteurs qui refusent la mesure :
// c'est le même tri que les entrées de usage_pays et usage_pages, donc le seul compte à diviser par elles. La table clics, elle, garde tout clic reçu.
import { nuage } from "./nuages.js";
export const TABLE_PAYS = `CREATE TABLE IF NOT EXISTS clics_pays (jour TEXT NOT NULL, site TEXT NOT NULL, version TEXT NOT NULL, pays TEXT NOT NULL, appareil TEXT NOT NULL,
  marchand TEXT NOT NULL, zone TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (jour, site, version, pays, appareil, marchand, zone))`;
export const versionDe = (site, page) => (/wanneerkopen/.test(site) ? "nl" : /^\/fr(\/|$)/.test(page) ? "fr" : "be");
const MAX_JOUR = 5000, MAX_OCTETS = 600;
// Robots qui exécutent le JavaScript : outils déclarés, et faux iPhone « iOS 15.0 » (pic de déc. 2026, surtout depuis les États-Unis).
// shortcut: liste fixe d'empreintes, à revoir si un nouveau pic de clics sans visites belges apparaît.
export const robot = (ua) => !ua || /bot|crawl|spider|headless|lighthouse|preview/i.test(ua) || /OS 15_0 like Mac OS X/.test(ua);
const fini = () => new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
export async function onRequestPost({ request, env }) {
  try {
    const db = env.CLICS, u = new URL(request.url); if (!db) { console.error(JSON.stringify({ m: "clic", e: "base D1 CLICS non liée : aucun clic compté" })); return fini(); }
    // Une origine annoncée doit être la nôtre. Une requête sans Origin ni Sec-Fetch-Site passe, exprès : l'exiger ne gênerait pas un faussaire
    // (un en-tête s'ajoute en une ligne) et perdrait les clics des navigateurs qui ne l'envoient pas (Firefox avant 70 sur un POST de même origine,
    // Safari avant 16.4 pour Sec-Fetch-Site, en-têtes retirés par un proxy). Le compteur mesure les ventes : aucun vrai clic ne doit se perdre.
    const o = request.headers.get("Origin"), s = request.headers.get("Sec-Fetch-Site");
    if ((o && o !== u.origin) || (s && s !== "same-origin")) return fini();
    if (robot(request.headers.get("User-Agent"))) return fini();
    if (Number(request.headers.get("Content-Length") ?? 0) > MAX_OCTETS) return fini();
    const t = await request.text(); if (t.length > MAX_OCTETS) return fini();
    const b = JSON.parse(t), m = String(b?.m ?? ""), p = String(b?.p ?? ""), z = String(b?.z ?? "");
    if (!/^[\p{L}\p{N} .&'’()/+-]{1,40}$/u.test(m) || !/^\/[\w\-/.%]{0,180}$/.test(p) || !/^[a-z0-9-]{0,24}$/.test(z)) return fini();
    const jour = new Date().toISOString().slice(0, 10);
    // Plafond par jour et par site : un abus sur un site n'aveugle pas le compteur des autres.
    const site = u.hostname.replace(/^www\./, "");
    if ((await db.prepare("SELECT COUNT(*) AS n FROM clics WHERE jour = ? AND site = ?").bind(jour, site).first("n")) >= MAX_JOUR) { console.warn(JSON.stringify({ m: "clic", site, e: `plafond de ${MAX_JOUR} clics atteint pour ${jour} : clic non compté` })); return fini(); }
    await db.prepare("INSERT INTO clics (jour, site, page, marchand, zone) VALUES (?, ?, ?, ?, ?)").bind(jour, site, p, m, z).run();
    if (b.d !== 1 && !nuage(request.cf)) try {
      const pays = /^[A-Z]{2}$/.test(request.cf?.country ?? "") ? request.cf.country : "XX", a = /^[tao]$/.test(b.a ?? "") ? b.a : "";
      const noter = () => db.prepare(`INSERT INTO clics_pays (jour, site, version, pays, appareil, marchand, zone, n) VALUES (?, ?, ?, ?, ?, ?, ?, 1)
        ON CONFLICT(jour, site, version, pays, appareil, marchand, zone) DO UPDATE SET n = n + 1`).bind(jour, site, versionDe(site, p), pays, a, m, z).run();
      // Table créée au premier clic qui ne la trouve pas.
      try { await noter(); } catch (e) { if (!/no such table/i.test(String(e?.message))) throw e; await db.prepare(TABLE_PAYS).run(); await noter(); }
    } catch (e) { console.error(JSON.stringify({ m: "clic", e: `clics_pays : ${e?.message ?? e}` })); }
  } catch (e) { console.error(JSON.stringify({ m: "clic", e: String(e?.message ?? e) })); /* un clic perdu ne doit jamais gêner la visite, mais il laisse une trace (journaux Workers) */ }
  return fini();
}
