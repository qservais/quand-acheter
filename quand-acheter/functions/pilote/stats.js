// Chiffres de la page pilote (protégée par _middleware.js), en un seul endroit :
// - clics vers les marchands, en direct, lus dans la base D1 « clics » (jours en UTC) ;
// - ventes bol importées depuis le rapport de l'espace partenaire (table D1 « ventes_bol », montants privés) ;
// - visites, sources et ventes Awin jour par jour, lues dans les métriques du matin (quand-acheter/pilote/metriques/<jour>.json).
import { TABLE_BOL } from "./bol.js";
const H = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
// Marchands qui nous rémunèrent (même liste que pilote/metriques.mjs).
const PAYANTS = [/coolblue/i, /\bbol\b/i, /amazon/i];
const RAW = "https://raw.githubusercontent.com/qservais/quand-acheter/main/quand-acheter/pilote/metriques/";
const jourMoins = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
const paye = (m) => PAYANTS.some((re) => re.test(m));

async function metriques(jours) {
  const l = await Promise.all(jours.map(async (j) => {
    try { const r = await fetch(RAW + j + ".json", { cf: { cacheTtl: 900, cacheEverything: true } }); return r.ok ? await r.json() : null; } catch { return null; }
  }));
  return l.filter(Boolean);
}

// Statuts du rapport bol : « Open » tant que la commande peut encore être annulée ou retournée.
const annulee = "(lower(statut) LIKE '%reject%' OR lower(statut) LIKE '%cancel%' OR lower(statut) LIKE '%afgekeurd%' OR lower(statut) LIKE '%geannuleerd%' OR lower(statut) LIKE '%refus%' OR lower(statut) LIKE '%annul%')";
async function ventesBol(db, d7, d30) {
  try {
    await db.prepare(TABLE_BOL).run();
    const [r, parJour, d] = await Promise.all([
      db.prepare(`SELECT SUM(jour >= ? AND NOT ${annulee}) AS v7, SUM(CASE WHEN jour >= ? AND NOT ${annulee} THEN commission ELSE 0 END) AS c7,
        SUM(NOT ${annulee}) AS v30, SUM(CASE WHEN NOT ${annulee} THEN commission ELSE 0 END) AS c30,
        SUM(CASE WHEN approuve = 1 AND NOT ${annulee} THEN commission ELSE 0 END) AS valide30, SUM(${annulee}) AS annulees30
        FROM ventes_bol WHERE jour >= ?`).bind(d7, d7, d30).first(),
      db.prepare(`SELECT jour, SUM(quantite) AS n FROM ventes_bol WHERE jour >= ? AND NOT ${annulee} GROUP BY 1`).bind(d30).all(),
      db.prepare("SELECT MAX(importe) AS d FROM ventes_bol").first("d"),
    ]);
    const arr = (x) => Math.round((x ?? 0) * 100) / 100;
    return { j7: { ventes: r?.v7 ?? 0, commission: arr(r?.c7) }, j30: { ventes: r?.v30 ?? 0, commission: arr(r?.c30), validee: arr(r?.valide30), annulees: r?.annulees30 ?? 0 },
      parJour: Object.fromEntries(parJour.results.map((x) => [x.jour, x.n])), dernierImport: d ?? null };
  } catch { return { j7: null, j30: null, parJour: {}, dernierImport: null }; }
}

export async function onRequestGet({ env }) {
  const db = env.CLICS, auj = jourMoins(0), d7 = jourMoins(6), d30 = jourMoins(29);
  const [marchands, parJour, pages, sites] = await Promise.all([
    db.prepare("SELECT marchand, SUM(jour = ?) AS auj, SUM(jour >= ?) AS j7, COUNT(*) AS j30 FROM clics WHERE jour >= ? GROUP BY 1 ORDER BY j30 DESC").bind(auj, d7, d30).all(),
    db.prepare("SELECT jour, marchand, COUNT(*) AS n FROM clics WHERE jour >= ? GROUP BY 1, 2").bind(jourMoins(13)).all(),
    db.prepare("SELECT site, page, COUNT(*) AS n FROM clics WHERE jour >= ? GROUP BY 1, 2 ORDER BY n DESC LIMIT 10").bind(d7).all(),
    db.prepare("SELECT site, SUM(jour >= ?) AS j7, COUNT(*) AS j30 FROM clics WHERE jour >= ? GROUP BY 1").bind(d7, d30).all(),
  ]);
  const bol = await ventesBol(db, d7, d30);
  const jours = {};
  for (const { jour, marchand, n } of parJour.results) { const j = (jours[jour] ??= { clics: 0, payes: 0 }); j.clics += n; if (paye(marchand)) j.payes += n; }
  const m = await metriques(Array.from({ length: 14 }, (_, i) => jourMoins(i + 1)));
  const somme = (k) => marchands.results.reduce((s, x) => s + (x[k] ?? 0), 0), payes = (k) => marchands.results.reduce((s, x) => s + (paye(x.marchand) ? x[k] ?? 0 : 0), 0);
  return new Response(JSON.stringify({
    genere: new Date().toISOString(),
    clics: { auj: { total: somme("auj"), payes: payes("auj") }, j7: { total: somme("j7"), payes: payes("j7") }, j30: { total: somme("j30"), payes: payes("j30") },
      marchands: marchands.results.map((x) => ({ ...x, paye: paye(x.marchand) })), pages: pages.results, sites: sites.results },
    jours: Array.from({ length: 14 }, (_, i) => jourMoins(i)).map((j) => { const x = m.find((y) => y.jour === j);
      return { jour: j, clics: jours[j]?.clics ?? 0, payes: jours[j]?.payes ?? 0, ventesBol: bol.parJour[j] ?? 0, visites: x?.visites?.total ?? null, belgique: x?.visites?.belgique ?? null }; }),
    hier: m[0] ? { jour: m[0].jour, sources: m[0].visites?.sourcesBE ?? [], pages: m[0].visites?.pagesBE ?? [], appareils: m[0].visites?.appareilsBE ?? {}, parSite: m[0].visites?.parSite ?? {} } : null,
    bol: { j7: bol.j7, j30: bol.j30, dernierImport: bol.dernierImport },
    awin: m[0]?.awin ? { ventes7j: m[0].awin.ventes7j ?? null, rejoints: m[0].awin.rejoints ?? [], enAttente: (m[0].awin.enAttente ?? []).length } : null,
  }), { headers: H });
}
