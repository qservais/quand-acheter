// Chiffres de la vue « Usage » du pilote (protégée par _middleware.js), lus dans les tables usage_* écrites par functions/api/usage.js.
// GET /pilote/usage?j=7|30 : synthèse (rebond, défilement, zones cliquées, éléments jamais cliqués, clics morts et rageurs).
// GET /pilote/usage?j=7&carte=1&modele=/produit/*|page=/x/&site=…&appareil=t|a|o&type=c|m|r : cases de la carte de chaleur.
import { preparer } from "../api/usage.js";
import { SEGMENTS, RAYONS, GUIDES, FAMILLES, MORCEAUX } from "../../config/adresses-nl.mjs";
const H = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
const json = (x, status = 200) => new Response(JSON.stringify(x), { status, headers: H });
const jourMoins = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
const FR_SITE = "quandacheter.com";

// La carte de chaleur s'affiche sur la vraie page, chargée depuis ce site : une page néerlandaise est montrée par son équivalent français.
const inverse = (o) => Object.fromEntries(Object.entries(o).map(([a, b]) => [b, a]));
const SEG = inverse(SEGMENTS), NOMS = inverse({ ...RAYONS, ...GUIDES, ...FAMILLES });
export function versFr(page) {
  const s = page.split("/").filter(Boolean); if (!s.length) return "/";
  return "/" + s.map((x, i) => (i === 0 ? SEG[x] ?? x : NOMS[x] ?? MORCEAUX.reduceRight((t, [a, b]) => t.replaceAll(b, a), x))).join("/") + (page.endsWith("/") ? "/" : "");
}

async function carte(db, p, depuis) {
  const app = ["t", "a", "o"].includes(p.get("appareil")) ? p.get("appareil") : "o";
  const types = ["c", "m", "r"].includes(p.get("type")) ? [p.get("type")] : ["c", "m"];
  const page = p.get("page"), site = p.get("site") ?? FR_SITE, mod = p.get("modele");
  if (!page && !mod) return json({ erreur: "page ou modèle attendu" }, 400);
  const filtre = page ? "site = ? AND page = ?" : "modele = ?", args = page ? [site, page] : [mod];
  const [cases, vues] = await Promise.all([
    db.prepare(`SELECT gx, gy, SUM(n) AS n FROM usage_clics WHERE jour >= ? AND appareil = ? AND type IN (${types.map(() => "?").join(",")}) AND ${filtre} GROUP BY 1, 2`).bind(depuis, app, ...types, ...args).all(),
    db.prepare(`SELECT SUM(vues) AS vues, SUM(d25) AS d25, SUM(d50) AS d50, SUM(d75) AS d75, SUM(d100) AS d100 FROM usage_pages WHERE jour >= ? AND appareil = ? AND ${filtre}`).bind(depuis, app, ...args).first(),
  ]);
  let fond = page ? (site === FR_SITE ? page : versFr(page)) : null;
  if (!fond) { const x = await db.prepare("SELECT site, page FROM usage_pages WHERE jour >= ? AND modele = ? GROUP BY site, page ORDER BY site = ? DESC, SUM(vues) DESC LIMIT 1").bind(depuis, mod, FR_SITE).first();
    fond = x ? (x.site === FR_SITE ? x.page : versFr(x.page)) : "/"; }
  return json({ appareil: app, fond, cases: cases.results.map((c) => [c.gx, c.gy, c.n]), vues: vues?.vues ?? 0,
    defilement: { d25: vues?.d25 ?? 0, d50: vues?.d50 ?? 0, d75: vues?.d75 ?? 0, d100: vues?.d100 ?? 0 } });
}

export async function onRequestGet({ request, env }) {
  const db = env.CLICS, p = new URL(request.url).searchParams, j = p.get("j") === "30" ? 30 : 7, depuis = jourMoins(j - 1);
  await preparer(db);
  if (p.get("carte")) return carte(db, p, depuis);
  const somme = "SUM(vues) AS vues, SUM(entrees) AS entrees, SUM(engagees) AS engagees, SUM(secondes) AS secondes, SUM(d25) AS d25, SUM(d50) AS d50, SUM(d75) AS d75, SUM(d100) AS d100, SUM(clics) AS clics, SUM(morts) AS morts, SUM(rageurs) AS rageurs";
  const [total, appareils, modeles, pages, zones, jamais, frustrations, choix] = await Promise.all([
    db.prepare(`SELECT ${somme} FROM usage_pages WHERE jour >= ?`).bind(depuis).first(),
    db.prepare("SELECT appareil, SUM(vues) AS vues FROM usage_pages WHERE jour >= ? GROUP BY 1").bind(depuis).all(),
    db.prepare(`SELECT modele, COUNT(DISTINCT site || page) AS pages, ${somme} FROM usage_pages WHERE jour >= ? GROUP BY 1 ORDER BY vues DESC`).bind(depuis).all(),
    // Pages au plus fort rebond : au moins 3 entrées sur la période, pour ne pas classer le hasard.
    db.prepare(`SELECT site, page, modele, ${somme} FROM usage_pages WHERE jour >= ? GROUP BY site, page HAVING SUM(entrees) >= 3
      ORDER BY 1.0 * (SUM(entrees) - SUM(engagees)) / SUM(entrees) DESC, SUM(entrees) DESC LIMIT 15`).bind(depuis).all(),
    db.prepare("SELECT modele, cible, SUM(n) AS n, SUM(CASE WHEN type = 'm' THEN n ELSE 0 END) AS morts FROM usage_clics WHERE jour >= ? AND type IN ('c', 'm') GROUP BY 1, 2 ORDER BY n DESC LIMIT 20").bind(depuis).all(),
    // Éléments cliquables affichés (relevés sur une visite sur cinq) qui n'ont reçu aucun clic sur la période.
    db.prepare(`SELECT e.modele, e.cible, SUM(e.n) AS vues FROM usage_elements e WHERE e.jour >= ?
      AND NOT EXISTS (SELECT 1 FROM usage_clics c WHERE c.jour >= ? AND c.modele = e.modele AND c.cible = e.cible AND c.type IN ('c', 'm'))
      GROUP BY 1, 2 ORDER BY vues DESC LIMIT 30`).bind(depuis, depuis).all(),
    db.prepare(`SELECT modele, cible, SUM(CASE WHEN type = 'm' THEN n ELSE 0 END) AS morts, SUM(CASE WHEN type = 'r' THEN n ELSE 0 END) AS rageurs
      FROM usage_clics WHERE jour >= ? AND type IN ('m', 'r') GROUP BY 1, 2 ORDER BY morts + rageurs DESC LIMIT 15`).bind(depuis).all(),
    db.prepare("SELECT site, page, modele, SUM(vues) AS vues FROM usage_pages WHERE jour >= ? GROUP BY site, page ORDER BY vues DESC LIMIT 25").bind(depuis).all(),
  ]);
  return json({ genere: new Date().toISOString(), jours: j, total: total ?? {}, appareils: Object.fromEntries(appareils.results.map((x) => [x.appareil, x.vues])),
    modeles: modeles.results, pages: pages.results, zones: zones.results, jamais: jamais.results, frustrations: frustrations.results, choix: choix.results });
}
