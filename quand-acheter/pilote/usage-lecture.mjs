// Lecture seule de la mesure d'usage (D1 « clics », tables usage_*) pour ordonner menu, filtres et tris selon l'usage réel.
// N'affiche que des totaux agrégés (pages, zones cliquées), jamais de donnée de visiteur (il n'y en a pas). Uniquement des SELECT.
const { CLOUDFLARE_API_TOKEN: CF, CLOUDFLARE_ACCOUNT_ID: ACC } = process.env;
const D1 = "0370363f-79f1-4157-b4c7-3db010b64a5c", jours = +(process.argv[2] || 30);
if (!CF || !ACC) { console.log("Clés Cloudflare absentes."); process.exit(0); }
const sql = async (q, params = []) => {
  if (!/^\s*SELECT/i.test(q)) throw new Error("lecture seule");
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${ACC}/d1/database/${D1}/query`, { method: "POST", headers: { Authorization: `Bearer ${CF}`, "Content-Type": "application/json" }, body: JSON.stringify({ sql: q, params }) });
  const j = await r.json(); if (!r.ok || j.success === false) throw new Error(JSON.stringify(j.errors).slice(0, 300)); return j.result[0].results;
};
const depuis = new Date(Date.now() - jours * 864e5).toISOString().slice(0, 10);
const montre = (titre, l) => { console.log(`\n## ${titre}`); for (const x of l) console.log(Object.values(x).join(" | ")); };
const blocs = [
  ["Vues par modèle de page et site", "SELECT site, modele, SUM(vues) AS vues, SUM(clics) AS clics FROM usage_pages WHERE jour >= ? GROUP BY 1, 2 ORDER BY vues DESC LIMIT 60"],
  ["Pages d'outils (cibles du menu) par site", "SELECT site, page, SUM(vues) AS vues FROM usage_pages WHERE jour >= ? AND (page IN ('/baisses/','/moins-cher/','/quand-acheter/','/comparer/','/calendrier/','/idees-cadeaux/','/soldes/','/barometre/','/mes-produits/','/ajouter/','/meilleur/','/magasin/','/guides/','/marque/','/produits/','/newsletter/','/black-friday/','/cyber-monday/') OR page LIKE '/prijsdalingen/%' OR page LIKE '/goedkoper/%') GROUP BY 1, 2 ORDER BY vues DESC LIMIT 60"],
  ["Rayons les plus vus (pages rayon)", "SELECT page, SUM(vues) AS vues FROM usage_pages WHERE jour >= ? AND (page LIKE '/meilleur-moment-pour-acheter/%' OR page LIKE '/beste-moment-om-te-kopen/%') GROUP BY 1 ORDER BY vues DESC LIMIT 60"],
  ["Modèles quand-acheter les plus vus", "SELECT page, SUM(vues) AS vues FROM usage_pages WHERE jour >= ? AND page LIKE '/quand-acheter/_%' GROUP BY 1 ORDER BY vues DESC LIMIT 30"],
  ["Zones cliquées (clics utiles) par modèle de page", "SELECT modele, cible, SUM(n) AS n FROM usage_clics WHERE jour >= ? AND type = 'c' GROUP BY 1, 2 ORDER BY n DESC LIMIT 120"],
  ["Zones cliquées du menu, de la recherche, des filtres et tris (toutes pages)", "SELECT cible, appareil, SUM(n) AS n FROM usage_clics WHERE jour >= ? AND type = 'c' AND (cible LIKE '%menu%' OR cible LIKE '%uv%' OR cible LIKE '%dock%' OR cible LIKE '%fp%' OR cible LIKE '%sel%' OR cible LIKE '%chips%' OR cible LIKE '%facet%' OR cible LIKE '%sort%' OR cible LIKE '%tri%' OR cible LIKE '%filt%' OR cible LIKE '%burger%' OR cible LIKE '%hd-%' OR cible LIKE '%tabbar%' OR cible LIKE '%tools%') GROUP BY 1, 2 ORDER BY n DESC LIMIT 120"],
  ["Clics dans le menu : position (case de grille x 2 %, y 50 px) par appareil", "SELECT appareil, cible, gx, gy, SUM(n) AS n FROM usage_clics WHERE jour >= ? AND type = 'c' AND (cible LIKE '%menu%' OR cible LIKE '%uv%') GROUP BY 1, 2, 3, 4 ORDER BY n DESC LIMIT 80"],
  ["Éléments cliquables vus (inventaire 20 %)", "SELECT modele, cible, SUM(n) AS n FROM usage_elements WHERE jour >= ? GROUP BY 1, 2 ORDER BY n DESC LIMIT 60"],
];
console.log(`Usage depuis le ${depuis} (${jours} jours)`);
for (const [t, q] of blocs) { try { montre(t, await sql(q, [depuis])); } catch (e) { console.log(`\n## ${t}\nerreur : ${e.message}`); } }
