// Chiffres de la page pilote (protégée par _middleware.js), en un seul endroit :
// - clics vers les marchands, en direct, lus dans la base D1 « clics » (jours en UTC) ;
// - ventes bol importées depuis le rapport de l'espace partenaire (table D1 « ventes_bol », montants privés) ;
// - visites, sources et ventes Awin jour par jour, lues dans les métriques du matin (quand-acheter/pilote/metriques/<jour>.json) ;
// - retour des visiteurs : alertes, notifications et lettre du jeudi avec son encart (table « fidelite »), abonnements actifs (« push_abonnes »), entrées par provenance (« usage_entrees »).
import { TABLE_BOL } from "./bol.js";
import { PROVENANCES } from "../api/usage.js";
import { SECTIONS, sectionDe } from "../../config/sections-suivies.mjs";
const H = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
// Annonceurs : réseau d'affiliation et statut. Pour Awin, le statut vient du relevé du matin (rejoints / en attente) ;
// les autres sont tenus ici à la main. « accepte » = le lien rapporte une commission.
const ANNONCEURS = [
  { re: /coolblue/i, nom: "Coolblue", reseau: "Awin", awin: /coolblue/i },
  { re: /\bbol\b/i, nom: "bol", reseau: "Partenaires bol", statut: "accepte" },
  { re: /amazon/i, nom: "Amazon", reseau: "Amazon Partenaires", statut: "accepte" },
  { re: /dreamland/i, nom: "DreamLand", reseau: "Awin", awin: /dreamland/i },
  { re: /vanden ?borre/i, nom: "Vanden Borre", reseau: "Awin", awin: /vanden ?borre/i },
  { re: /conrad/i, nom: "Conrad", reseau: "Awin", awin: /conrad/i },
  { re: /^lg$/i, nom: "LG", reseau: "Awin", awin: /^lg\b/i },
  { re: /^acer$/i, nom: "Acer", reseau: "Awin", awin: /^acer be/i },
  { re: /^tink$/i, nom: "tink", reseau: "Awin", awin: /^tink be/i },
  { re: /^brickworld$/i, nom: "Brickworld", reseau: "Awin", awin: /^brickworld/i },
  // Joybuy BNL : accepté le 11 décembre 2026 (config/merchants.mjs) mais absent du relevé Awin, limité aux programmes belges.
  { re: /joybuy/i, nom: "Joybuy", reseau: "Awin", statut: "accepte" },
  { re: /costway/i, nom: "Costway", reseau: "Effinity", statut: "accepte" },
  { re: /zooplus/i, nom: "Zooplus", reseau: "Awin", awin: /zooplus be/i },
  { re: /maxi ?zoo/i, nom: "Maxi Zoo", reseau: "Awin", awin: /maxi ?zoo/i },
  { re: /electro ?d[ée]p[oô]t/i, nom: "Electro Dépôt", reseau: "Awin", awin: /electro ?d[ée]p[oô]t/i },
  { re: /lotana/i, nom: "Lotana", reseau: "Daisycon", statut: "accepte" },
  { re: /valhalla/i, nom: "Valhalla", reseau: "Daisycon", statut: "accepte" },
  { re: /^prime video$/i, nom: "Prime Video", reseau: "Daisycon", statut: "accepte" },
  { re: /^figo$/i, nom: "Figo", reseau: "Awin", awin: /^figo/i },
  { re: /lego/i, nom: "LEGO.com", reseau: "Daisycon", statut: "accepte" },
  { re: /alternate/i, nom: "Alternate", reseau: "Daisycon", statut: "attente" },
  { re: /kr[eë]fel/i, nom: "Krëfel", reseau: "Sovrn Commerce", statut: "attente" },
  { re: /mediamarkt/i, nom: "MediaMarkt", reseau: "–", statut: "aucun" },
  { re: /gomibo/i, nom: "Gomibo", reseau: "–", statut: "aucun" },
  { re: /steam/i, nom: "Steam", reseau: "–", statut: "aucun" },
  { re: /ikea/i, nom: "IKEA", reseau: "–", statut: "aucun" },
  { re: /bricolage/i, nom: "Mr Bricolage", reseau: "–", statut: "aucun" },
];
let awinEtat = { rejoints: [], enAttente: [] };
const annonceur = (m) => ANNONCEURS.find((a) => a.re.test(m));
const statut = (a) => !a ? "aucun" : a.statut ?? (awinEtat.rejoints.some((x) => a.awin.test(x.nom)) ? "accepte" : awinEtat.enAttente.some((x) => a.awin.test(x.nom)) ? "attente" : "inconnu");
const RAW = "https://raw.githubusercontent.com/qservais/quand-acheter/main/quand-acheter/pilote/metriques/";
const jourMoins = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
const paye = (m) => statut(annonceur(m)) === "accepte";

async function metriques(jours) {
  const l = await Promise.all(jours.map(async (j) => {
    try { const r = await fetch(RAW + j + ".json", { cf: { cacheTtl: 900, cacheEverything: true } }); return r.ok ? await r.json() : null; } catch { return null; }
  }));
  return l.filter(Boolean);
}

async function lireCumul() {
  try { const r = await fetch(RAW + "cumul.json", { cf: { cacheTtl: 900, cacheEverything: true } }); return r.ok ? await r.json() : null; } catch { return null; }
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

// Retour des visiteurs sur 7 jours, 30 jours et depuis le début (fidelite est gardée sans limite, usage_entrees 90 jours).
// Une table absente (rien encore inscrit) donne des zéros, jamais une erreur.
const EVENEMENTS = ["alerte-demande", "alerte-arret", "push-abonnement", "push-arret", "push-envoi", "push-mort", "encart-vu", "encart-ferme", "lettre-encart", "lettre-page"];
export async function retour(db, d7, d30) {
  const lire = async (sql, ...a) => { try { return (await db.prepare(sql).bind(...a).all()).results ?? []; } catch { return []; } };
  const per = (x, k) => ({ j7: x?.[k + "7"] ?? 0, j30: x?.[k + "30"] ?? 0, tout: x?.[k] ?? 0 }), premier = (l) => l.reduce((d, x) => (!d || x.debut < d ? x.debut : d), null);
  const [ev, actifs, en] = await Promise.all([
    lire("SELECT evenement, SUM(CASE WHEN jour >= ? THEN n ELSE 0 END) AS n7, SUM(CASE WHEN jour >= ? THEN n ELSE 0 END) AS n30, SUM(n) AS n, MIN(jour) AS debut FROM fidelite GROUP BY 1", d7, d30),
    lire("SELECT COUNT(*) AS n FROM push_abonnes"),
    lire(`SELECT source, SUM(CASE WHEN jour >= ? THEN entrees ELSE 0 END) AS e7, SUM(CASE WHEN jour >= ? THEN engagees ELSE 0 END) AS g7,
      SUM(CASE WHEN jour >= ? THEN entrees ELSE 0 END) AS e30, SUM(CASE WHEN jour >= ? THEN engagees ELSE 0 END) AS g30,
      SUM(entrees) AS e, SUM(engagees) AS g, MIN(jour) AS debut FROM usage_entrees GROUP BY 1`, d7, d7, d30, d30),
  ]);
  return { actifs: actifs[0]?.n ?? 0, debut: { fidelite: premier(ev), entrees: premier(en) },
    evenements: Object.fromEntries(EVENEMENTS.map((k) => [k, per(ev.find((x) => x.evenement === k), "n")])),
    entrees: Object.fromEntries(PROVENANCES.map((k) => { const x = en.find((y) => y.source === k); return [k, { entrees: per(x, "e"), engagees: per(x, "g") }]; })) };
}

export async function onRequestGet({ env }) {
  const db = env.CLICS, auj = jourMoins(0), d7 = jourMoins(6), d30 = jourMoins(29);
  const [m0, cumul] = await Promise.all([metriques([jourMoins(1)]), lireCumul()]);
  awinEtat = { rejoints: m0[0]?.awin?.rejoints ?? [], enAttente: m0[0]?.awin?.enAttente ?? [] };
  const [marchands, parJour, pages, sites, tout, mois] = await Promise.all([
    db.prepare("SELECT marchand, SUM(jour = ?) AS auj, SUM(jour >= ?) AS j7, COUNT(*) AS j30 FROM clics WHERE jour >= ? GROUP BY 1 ORDER BY j30 DESC").bind(auj, d7, d30).all(),
    db.prepare("SELECT jour, marchand, COUNT(*) AS n FROM clics WHERE jour >= ? GROUP BY 1, 2").bind(jourMoins(13)).all(),
    db.prepare("SELECT site, page, COUNT(*) AS n FROM clics WHERE jour >= ? GROUP BY 1, 2 ORDER BY n DESC LIMIT 10").bind(d7).all(),
    db.prepare("SELECT site, SUM(jour >= ?) AS j7, COUNT(*) AS j30 FROM clics WHERE jour >= ? GROUP BY 1").bind(d7, d30).all(),
    db.prepare("SELECT marchand, COUNT(*) AS n, MIN(jour) AS premier, SUM(site LIKE 'wanneer%') AS nl FROM clics GROUP BY 1 ORDER BY n DESC").all(),
    db.prepare("SELECT substr(jour, 1, 7) AS mois, marchand, COUNT(*) AS n FROM clics GROUP BY 1, 2").all(),
  ]);
  const [bol, fidelite] = await Promise.all([ventesBol(db, d7, d30), retour(db, d7, d30)]);
  // Sections suivies (cartes à collectionner, coffrets cadeaux) : clics des 7 derniers jours d'après l'adresse de la page, visites des métriques du matin.
  // Clics par espace publicitaire (zone pub-<page>-<format>, src/components/EspacePub.tsx), bannières qui défilent (banniere-…) et cases de grille (grille-…).
  const espaces = await db.prepare("SELECT zone, SUM(jour >= ?) AS j7, COUNT(*) AS j30 FROM clics WHERE jour >= ? AND (zone LIKE 'pub-%' OR zone LIKE 'banniere-%' OR zone LIKE 'grille-%') GROUP BY 1 ORDER BY j30 DESC").bind(d7, d30).all().then((r) => r.results ?? []).catch(() => []);
  const parPage = await db.prepare("SELECT page, marchand, COUNT(*) AS n FROM clics WHERE jour >= ? GROUP BY 1, 2").bind(d7).all().then((r) => r.results ?? []).catch(() => []);
  const jours = {};
  for (const { jour, marchand, n } of parJour.results) { const j = (jours[jour] ??= { clics: 0, payes: 0 }); j.clics += n; if (paye(marchand)) j.payes += n; }
  const m = await metriques(Array.from({ length: 14 }, (_, i) => jourMoins(i + 1)));
  const sections = SECTIONS.map((s) => { const c = parPage.filter((x) => sectionDe(x.page) === s.id), v = m.slice(0, 7).map((x) => x.sections?.[s.id]).filter(Boolean);
    return { id: s.id, nom: s.nom, clics7: c.reduce((n, x) => n + x.n, 0), payes7: c.reduce((n, x) => n + (paye(x.marchand) ? x.n : 0), 0),
      visites7: v.length ? v.reduce((n, x) => n + x.visites, 0) : null, belgique7: v.length ? v.reduce((n, x) => n + x.belgique, 0) : null, jours: v.length, pages: m[0]?.sections?.[s.id]?.pages ?? [] }; });
  const somme = (k) => marchands.results.reduce((s, x) => s + (x[k] ?? 0), 0), payes = (k) => marchands.results.reduce((s, x) => s + (paye(x.marchand) ? x[k] ?? 0 : 0), 0);
  return new Response(JSON.stringify({
    genere: new Date().toISOString(),
    clics: { auj: { total: somme("auj"), payes: payes("auj") }, j7: { total: somme("j7"), payes: payes("j7") }, j30: { total: somme("j30"), payes: payes("j30") },
      marchands: marchands.results.map((x) => ({ ...x, paye: paye(x.marchand) })), pages: pages.results, sites: sites.results, espaces },
    jours: Array.from({ length: 14 }, (_, i) => jourMoins(i)).map((j) => { const x = m.find((y) => y.jour === j);
      return { jour: j, clics: jours[j]?.clics ?? 0, payes: jours[j]?.payes ?? 0, ventesBol: bol.parJour[j] ?? 0, visites: x?.visites?.total ?? null, belgique: x?.visites?.belgique ?? null, versions: x?.versions ?? null }; }),
    hier: m[0] ? { jour: m[0].jour, sources: m[0].visites?.sourcesBE ?? [], pages: m[0].visites?.pagesBE ?? [], appareils: m[0].visites?.appareilsBE ?? {}, parSite: m[0].visites?.parSite ?? {} } : null,
    sections,
    bol: { j7: bol.j7, j30: bol.j30, dernierImport: bol.dernierImport },
    retour: fidelite,
    // Depuis le début : clics par annonceur (statut, réseau), mois par mois, et visites cumulées (pilote/metriques/cumul.json).
    macro: {
      debut: tout.results.reduce((d, x) => !d || x.premier < d ? x.premier : d, null),
      annonceurs: tout.results.map((x) => { const a = annonceur(x.marchand); return { marchand: x.marchand, nom: a?.nom ?? x.marchand, reseau: a?.reseau ?? "–", statut: statut(a), n: x.n, nl: x.nl ?? 0, premier: x.premier }; }),
      mois: Object.values(mois.results.reduce((o, x) => { const k = (o[x.mois] ??= { mois: x.mois, clics: 0, payes: 0 }); k.clics += x.n; if (paye(x.marchand)) k.payes += x.n; return o; },
        Object.fromEntries(Object.keys(cumul?.mois ?? {}).map((k) => [k, { mois: k, clics: 0, payes: 0 }])))).sort((a, b) => a.mois.localeCompare(b.mois))
        .map((k) => ({ ...k, visites: cumul?.mois?.[k.mois]?.visites ?? null, belgique: cumul?.mois?.[k.mois]?.belgique ?? null })),
      visites: cumul ? { debut: cumul.debut, fin: cumul.fin, total: cumul.total.visites, belgique: cumul.total.belgique, sources: cumul.sourcesBE ?? [] } : null,
      enAttente: awinEtat.enAttente.map((x) => x.nom),
    },
    awin: m[0]?.awin ? { ventes7j: m[0].awin.ventes7j ?? null, rejoints: m[0].awin.rejoints ?? [], enAttente: (m[0].awin.enAttente ?? []).length } : null,
  }), { headers: H });
}
