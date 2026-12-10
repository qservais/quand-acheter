// Usage du site pour le pilote : écrit pilote/metriques/<jour>.usage.json, la même synthèse que la vue « Usage » de la page pilote
// (rebond, défilement, zones cliquées, éléments jamais cliqués, clics morts et rageurs), plus la carte de chaleur résumée en texte :
// part des clics par hauteur d'écran, par modèle de page et par appareil. 7 jours jusqu'à <jour> inclus, comparés aux 7 jours d'avant.
// Lecture seule de la base D1 « clics » (uniquement des SELECT). Que des totaux agrégés : la mesure ne garde aucune donnée de visiteur.
// Sans clé, écrit quand même le fichier avec « manque ». Ne plante jamais.
// Usage : node pilote/usage-jour.mjs [AAAA-MM-JJ] [fichier de sortie]
import { writeFileSync } from "node:fs";
const { CLOUDFLARE_API_TOKEN: CF, CLOUDFLARE_ACCOUNT_ID: ACC } = process.env;
const D1 = "0370363f-79f1-4157-b4c7-3db010b64a5c";
const jour = process.argv[2] || new Date(Date.now() - 864e5).toISOString().slice(0, 10);
const fichier = process.argv[3] || new URL(`./metriques/${jour}.usage.json`, import.meta.url);
const moins = (n) => new Date(Date.parse(jour) - n * 864e5).toISOString().slice(0, 10);
const debut = moins(6), avant = moins(13);
const sortie = { jour, genere: new Date().toISOString(), periode: [debut, jour], comparaison: [avant, moins(7)], manque: [], erreurs: [] };

const sql = async (q, params = []) => {
  if (!/^\s*SELECT/i.test(q)) throw new Error("lecture seule");
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${ACC}/d1/database/${D1}/query`, { method: "POST", headers: { Authorization: `Bearer ${CF}`, "Content-Type": "application/json" }, body: JSON.stringify({ sql: q, params }) });
  const j = await r.json(); if (!r.ok || j.success === false) throw new Error(JSON.stringify(j.errors).slice(0, 300)); return j.result[0].results;
};
const pc = (a, b) => (b > 0 ? Math.round((1000 * a) / b) / 10 : null);
// Ratios lisibles : rebond = entrées sans visite engagée ; défilement = part des vues arrivées à 50 % / 75 % / bas de page.
const ratios = (x) => ({ vues: x.vues ?? 0, entrees: x.entrees ?? 0, rebond: pc((x.entrees ?? 0) - (x.engagees ?? 0), x.entrees), d50: pc(x.d50, x.vues), d75: pc(x.d75, x.vues), d100: pc(x.d100, x.vues),
  secondesParVue: x.vues ? Math.round(x.secondes / x.vues) : null, clicsParVue: x.vues ? Math.round((100 * x.clics) / x.vues) / 100 : null, morts: x.morts ?? 0, rageurs: x.rageurs ?? 0 });
const somme = "SUM(vues) AS vues, SUM(entrees) AS entrees, SUM(engagees) AS engagees, SUM(secondes) AS secondes, SUM(d50) AS d50, SUM(d75) AS d75, SUM(d100) AS d100, SUM(clics) AS clics, SUM(morts) AS morts, SUM(rageurs) AS rageurs";
const P = "jour >= ? AND jour <= ?", per = [debut, jour], prec = [avant, moins(7)];

const blocs = {
  total: async () => ratios((await sql(`SELECT ${somme} FROM usage_pages WHERE ${P}`, per))[0] ?? {}),
  totalAvant: async () => ratios((await sql(`SELECT ${somme} FROM usage_pages WHERE ${P}`, prec))[0] ?? {}),
  appareils: async () => Object.fromEntries((await sql(`SELECT appareil, ${somme} FROM usage_pages WHERE ${P} GROUP BY 1`, per)).map((x) => [{ t: "telephone", a: "tablette", o: "ordinateur" }[x.appareil] ?? x.appareil, ratios(x)])),
  // Par modèle de page, avec la semaine d'avant pour voir ce qui bouge.
  modeles: async () => {
    const [a, b] = await Promise.all([per, prec].map((p) => sql(`SELECT modele, COUNT(DISTINCT site || page) AS pages, ${somme} FROM usage_pages WHERE ${P} GROUP BY 1 ORDER BY vues DESC LIMIT 25`, p)));
    const v = Object.fromEntries(b.map((x) => [x.modele, ratios(x)]));
    return a.map((x) => ({ modele: x.modele, pages: x.pages, ...ratios(x), avant: v[x.modele] ? { vues: v[x.modele].vues, rebond: v[x.modele].rebond, d75: v[x.modele].d75, clicsParVue: v[x.modele].clicsParVue } : null }));
  },
  // Pages au plus fort rebond (au moins 5 entrées, pour ne pas classer le hasard).
  pagesRebond: async () => (await sql(`SELECT site, page, modele, ${somme} FROM usage_pages WHERE ${P} GROUP BY site, page HAVING SUM(entrees) >= 5
      ORDER BY 1.0 * (SUM(entrees) - SUM(engagees)) / SUM(entrees) DESC, SUM(entrees) DESC LIMIT 15`, per)).map((x) => ({ site: x.site, page: x.page, modele: x.modele, ...ratios(x) })),
  pagesVues: async () => (await sql(`SELECT site, page, modele, ${somme} FROM usage_pages WHERE ${P} GROUP BY site, page ORDER BY vues DESC LIMIT 20`, per)).map((x) => ({ site: x.site, page: x.page, modele: x.modele, ...ratios(x) })),
  zones: async () => sql(`SELECT modele, cible, SUM(n) AS clics FROM usage_clics WHERE ${P} AND type = 'c' GROUP BY 1, 2 ORDER BY clics DESC LIMIT 40`, per),
  // Éléments cliquables affichés (relevés sur une visite sur cinq) qui n'ont reçu aucun clic.
  jamaisClics: async () => sql(`SELECT e.modele, e.cible, SUM(e.n) AS affichages FROM usage_elements e WHERE e.jour >= ? AND e.jour <= ?
      AND NOT EXISTS (SELECT 1 FROM usage_clics c WHERE c.jour >= ? AND c.jour <= ? AND c.modele = e.modele AND c.cible = e.cible AND c.type IN ('c', 'm'))
      GROUP BY 1, 2 ORDER BY affichages DESC LIMIT 25`, [...per, ...per]),
  frustrations: async () => sql(`SELECT modele, cible, SUM(CASE WHEN type = 'm' THEN n ELSE 0 END) AS morts, SUM(CASE WHEN type = 'r' THEN n ELSE 0 END) AS rageurs
      FROM usage_clics WHERE ${P} AND type IN ('m', 'r') GROUP BY 1, 2 ORDER BY morts + rageurs DESC LIMIT 15`, per),
  // Carte de chaleur en texte : part des clics utiles par hauteur (cases de 50 px ; un écran ≈ 800 px sur téléphone, 900 px sur ordinateur).
  hauteurs: async () => {
    const l = await sql(`SELECT modele, appareil, SUM(CASE WHEN gy < 16 THEN n ELSE 0 END) AS e1, SUM(CASE WHEN gy >= 16 AND gy < 32 THEN n ELSE 0 END) AS e2,
      SUM(CASE WHEN gy >= 32 AND gy < 64 THEN n ELSE 0 END) AS e3, SUM(CASE WHEN gy >= 64 THEN n ELSE 0 END) AS e4, SUM(n) AS n
      FROM usage_clics WHERE ${P} AND type = 'c' AND appareil IN ('t', 'o') GROUP BY 1, 2 HAVING SUM(n) >= 10 ORDER BY n DESC LIMIT 16`, per);
    return l.map((x) => ({ modele: x.modele, appareil: x.appareil === "t" ? "telephone" : "ordinateur", clics: x.n,
      premierEcran: pc(x.e1, x.n), deuxiemeEcran: pc(x.e2, x.n), ecrans3a4: pc(x.e3, x.n), auDela: pc(x.e4, x.n) }));
  },
  // Entrées par pays (code Cloudflare), pour compter nous-mêmes les visites belges : 10 premiers pays sur la période, et entrées BE par site (période et jour seul).
  pays: async () => {
    const [top, be] = await Promise.all([sql(`SELECT pays, SUM(entrees) AS entrees FROM usage_pays WHERE ${P} GROUP BY 1 ORDER BY entrees DESC LIMIT 10`, per),
      sql(`SELECT site, SUM(entrees) AS periode, SUM(CASE WHEN jour = ? THEN entrees ELSE 0 END) AS jour FROM usage_pays WHERE ${P} AND pays = 'BE' GROUP BY 1`, [jour, ...per])]);
    return { top, entreesBE: Object.fromEntries(be.map((x) => [x.site, { periode: x.periode, jour: x.jour }])) };
  },
  provenances: async () => sql(`SELECT site, source, SUM(entrees) AS entrees, SUM(engagees) AS engagees FROM usage_entrees WHERE ${P} GROUP BY 1, 2 ORDER BY entrees DESC`, per),
};

if (!CF || !ACC) sortie.manque.push("CLOUDFLARE_API_TOKEN ou CLOUDFLARE_ACCOUNT_ID");
else for (const [k, f] of Object.entries(blocs)) { try { sortie[k] = await f(); } catch (e) { sortie[k] = null; sortie.erreurs.push(`${k} : ${String(e.message).slice(0, 200)}`); } }
writeFileSync(fichier, JSON.stringify(sortie, null, 1) + "\n");
console.log(`Usage du ${debut} au ${jour} : ${sortie.total?.vues ?? "?"} vues, ${sortie.erreurs.length} erreur(s)${sortie.manque.length ? ", manque " + sortie.manque.join(", ") : ""}.`);
