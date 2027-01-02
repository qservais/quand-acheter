// Métriques de la veille pour le pilote : visites (Cloudflare Web Analytics), clics marchands (D1 « clics »),
// programmes Awin et Daisycon. Écrit pilote/metriques/<jour>.json (public, chiffres agrégés seulement) et, si Awin répond,
// pilote/metriques/<jour>.revenus.json (montants : le workflow le chiffre puis efface la version en clair).
// Daisycon : lu par la page pilote du site (/pilote/daisycon, qui garde les jetons) ; écrit aussi data/daisycon.json,
// la liste des programmes acceptés et de leur lien de suivi, pour brancher les liens marchands au prochain build.
// Sans clé, écrit quand même le fichier, avec la liste de ce qui manque. Ne plante jamais.
import { writeFileSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { couvertureParPartenaire, lireCatalogue } from "../scripts/audit-liens.mjs";
import { origines } from "../config/origines.mjs";
import { DEBUT_FIABLE, suivi } from "./suivi.mjs";
import { rapportAwin } from "../functions/pilote/awin.js";
import { releveEffinity } from "../functions/pilote/effinity.js";
import { MERCHANTS } from "../config/merchants.mjs";
import { SECTIONS, sectionDe } from "../config/sections-suivies.mjs";

const jour = process.argv[2] || new Date(Date.now() - 864e5).toISOString().slice(0, 10);
const { CLOUDFLARE_API_TOKEN: CF, CLOUDFLARE_ACCOUNT_ID: ACC, AWIN_API_TOKEN: AWIN, PILOTE_MOT_DE_PASSE: PILOTE } = process.env;
const D1 = "0370363f-79f1-4157-b4c7-3db010b64a5c", AWIN_ID = "3171293";
// Marchands dont le lien rapporte une commission (config/merchants.mjs, estRemunere). À compléter quand un programme est accepté,
// avec ANNONCEURS (functions/pilote/stats.js) et paye() plus bas.
const PAYANTS = [/coolblue/i, /\bbol\b/i, /amazon/i, /dreamland/i, /lotana/i, /valhalla/i, /lego/i, /vanden ?borre/i, /conrad/i, /joybuy/i, /^lg$/i, /costway/i, /^prime video$/i, /^figo$/i, /brickworld/i, /^acer$/i, /^tink$/i];

const sortie = { jour, genere: new Date().toISOString(), visites: null, clics: null, sections: null, awin: null, daisycon: null, couverture: null, manque: [], erreurs: [] };
const dir = new URL("./metriques/", import.meta.url);
mkdirSync(dir, { recursive: true });

async function cf(chemin, corps) {
  const r = await fetch(`https://api.cloudflare.com/client/v4/${chemin}`, {
    method: "POST", headers: { Authorization: `Bearer ${CF}`, "Content-Type": "application/json" }, body: JSON.stringify(corps),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.success === false || j.errors?.length) throw new Error(`${chemin.split("/").slice(-1)} ${r.status} ${JSON.stringify(j.errors ?? j).slice(0, 300)}`);
  return j;
}
const sql = async (q, params = []) => (await cf(`accounts/${ACC}/d1/database/${D1}/query`, { sql: q, params })).result[0].results;

async function visites() {
  const q = `query($acc: String!, $d: Date!) { viewer { accounts(filter: { accountTag: $acc }) {
    pays: rumPageloadEventsAdaptiveGroups(limit: 500, filter: { date: $d }) { count sum { visits } dimensions { countryName requestHost } }
    pages: rumPageloadEventsAdaptiveGroups(limit: 15, filter: { date: $d, countryName: "BE" }, orderBy: [sum_visits_DESC]) { sum { visits } dimensions { requestHost requestPath } }
    sources: rumPageloadEventsAdaptiveGroups(limit: 10, filter: { date: $d, countryName: "BE" }, orderBy: [sum_visits_DESC]) { sum { visits } dimensions { refererHost } }
    appareils: rumPageloadEventsAdaptiveGroups(limit: 5, filter: { date: $d, countryName: "BE" }) { sum { visits } dimensions { deviceType } }
  } } }`;
  const j = await cf("graphql", { query: q, variables: { acc: ACC, d: jour } });
  if (j.errors?.length) throw new Error(JSON.stringify(j.errors).slice(0, 300));
  const a = j.data.viewer.accounts[0] ?? {};
  const v = { total: 0, belgique: 0, pagesVues: 0, pagesVuesBE: 0, parSite: {}, parPays: {}, pagesBE: [], sourcesBE: [], appareilsBE: {} };
  for (const g of a.pays ?? []) {
    const n = g.sum.visits, pv = g.count ?? 0, site = g.dimensions.requestHost.replace(/^www\./, ""), p = g.dimensions.countryName;
    v.total += n; v.pagesVues += pv; v.parPays[p] = (v.parPays[p] ?? 0) + n;
    v.parSite[site] ??= { total: 0, belgique: 0, pagesVues: 0, pagesVuesBE: 0 }; v.parSite[site].total += n; v.parSite[site].pagesVues += pv;
    if (p === "BE") { v.belgique += n; v.pagesVuesBE += pv; v.parSite[site].belgique += n; v.parSite[site].pagesVuesBE += pv; }
  }
  v.parPays = Object.fromEntries(Object.entries(v.parPays).sort((x, y) => y[1] - x[1]).slice(0, 10));
  v.pagesBE = (a.pages ?? []).map((g) => ({ site: g.dimensions.requestHost.replace(/^www\./, ""), page: g.dimensions.requestPath, visites: g.sum.visits }));
  v.sourcesBE = (a.sources ?? []).map((g) => ({ source: g.dimensions.refererHost || "(direct)", visites: g.sum.visits }));
  for (const g of a.appareils ?? []) v.appareilsBE[g.dimensions.deviceType] = g.sum.visits;
  return v;
}

// Sections suivies à part (cartes à collectionner, coffrets cadeaux) : visites du jour par page, tous pays et Belgique, regroupées d'après l'adresse.
const versions = {};
async function sections() {
  const q = `query($acc: String!, $d: Date!) { viewer { accounts(filter: { accountTag: $acc }) {
    pages: rumPageloadEventsAdaptiveGroups(limit: 5000, filter: { date: $d }) { sum { visits } dimensions { requestHost requestPath countryName } }
  } } }`;
  const j = await cf("graphql", { query: q, variables: { acc: ACC, d: jour } });
  if (j.errors?.length) throw new Error(JSON.stringify(j.errors).slice(0, 300));
  const s = Object.fromEntries(SECTIONS.map((x) => [x.id, { visites: 0, belgique: 0, pages: {} }]));
  for (const g of j.data.viewer.accounts[0]?.pages ?? []) {
    // Version du site : Belgique en français, France (/fr/), néerlandais (wanneerkopen.com).
    const ver = /wanneerkopen/.test(g.dimensions.requestHost) ? "nl" : /^\/fr(\/|$)/.test(g.dimensions.requestPath) ? "fr" : "be";
    const vv = (versions[ver] ??= { visites: 0, belgique: 0, france: 0, paysBas: 0 }); vv.visites += g.sum.visits;
    if (g.dimensions.countryName === "BE") vv.belgique += g.sum.visits; if (g.dimensions.countryName === "FR") vv.france += g.sum.visits; if (g.dimensions.countryName === "NL") vv.paysBas += g.sum.visits;
    const id = sectionDe(g.dimensions.requestPath); if (!id) continue;
    const x = s[id], n = g.sum.visits, k = g.dimensions.requestHost.replace(/^www\./, "") + g.dimensions.requestPath;
    x.visites += n; if (g.dimensions.countryName === "BE") x.belgique += n; x.pages[k] = (x.pages[k] ?? 0) + n;
  }
  for (const x of Object.values(s)) x.pages = Object.entries(x.pages).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([page, visites]) => ({ page, visites }));
  return s;
}

async function clics() {
  const lignes = await sql("SELECT site, marchand, zone, COUNT(*) AS n FROM clics WHERE jour = ? GROUP BY 1, 2, 3", [jour]);
  const pages = await sql("SELECT site, page, COUNT(*) AS n FROM clics WHERE jour = ? GROUP BY 1, 2 ORDER BY n DESC LIMIT 15", [jour]);
  const c = { total: 0, payes: 0, parMarchand: {}, parZone: {}, parSite: {}, pages };
  for (const { site, marchand, zone, n } of lignes) {
    c.total += n;
    if (PAYANTS.some((re) => re.test(marchand))) c.payes += n;
    c.parMarchand[marchand] = (c.parMarchand[marchand] ?? 0) + n;
    c.parZone[zone || "autres"] = (c.parZone[zone || "autres"] ?? 0) + n;
    c.parSite[site] = (c.parSite[site] ?? 0) + n;
  }
  c.parMarchand = Object.fromEntries(Object.entries(c.parMarchand).sort((x, y) => y[1] - x[1]));
  c.partPayee = c.total ? Math.round((c.payes / c.total) * 1000) / 10 : null;
  return c;
}

// Taux de clic comparable : clics et entrées triés de la même façon (robots et grands hébergeurs écartés, tables clics_pays et usage_*), depuis le 1/01/2027.
// Par version du site (tous pays), par appareil, et pour les seuls visiteurs belges, par site. Une entrée = une arrivée sur le site.
// À lire sur 7 jours : un jour seul a trop peu de clics. Un jour sans clics_pays n'est compté ni en clics ni en entrées.
async function tauxComparables() {
  const debut = new Date(Date.parse(jour) - 6 * 864e5).toISOString().slice(0, 10);
  const premier = (await sql("SELECT MIN(jour) AS d FROM clics_pays").catch(() => []))[0]?.d; if (!premier) return null;
  const plein = new Date(Date.parse(premier) + 864e5).toISOString().slice(0, 10); if (plein > jour) return null; // premier jour : clics comptés en cours de journée seulement
  const de = [plein > debut ? plein : debut, jour], taux = (c, e) => (e ? Math.round((c / e) * 1000) / 10 : null), t = (l) => Object.fromEntries(l.map((x) => [x.k, x.n]));
  const VER = "CASE WHEN site LIKE 'wanneer%' THEN 'nl' WHEN page = '/fr/' OR page LIKE '/fr/%' THEN 'fr' ELSE 'be' END";
  const [cv, ev, ca, ea, cb, eb] = (await Promise.all([
    sql("SELECT version AS k, SUM(n) AS n FROM clics_pays WHERE jour BETWEEN ? AND ? GROUP BY 1", de),
    sql(`SELECT ${VER} AS k, SUM(entrees) AS n FROM usage_pages WHERE jour BETWEEN ? AND ? GROUP BY 1`, de),
    sql("SELECT appareil AS k, SUM(n) AS n FROM clics_pays WHERE jour BETWEEN ? AND ? GROUP BY 1", de),
    sql("SELECT appareil AS k, SUM(entrees) AS n FROM usage_pages WHERE jour BETWEEN ? AND ? GROUP BY 1", de),
    sql("SELECT site AS k, SUM(n) AS n FROM clics_pays WHERE pays = 'BE' AND jour BETWEEN ? AND ? GROUP BY 1", de),
    sql("SELECT site AS k, SUM(entrees) AS n FROM usage_pays WHERE pays = 'BE' AND jour BETWEEN ? AND ? GROUP BY 1", de),
  ])).map(t);
  const croise = (c, e) => Object.fromEntries([...new Set([...Object.keys(c), ...Object.keys(e)])].filter(Boolean).map((k) => [k, { clics: c[k] ?? 0, entrees: e[k] ?? 0, taux: taux(c[k] ?? 0, e[k] ?? 0) }]));
  return { periode: de, parVersion: croise(cv, ev), parAppareil: croise(ca, ea), visiteursBelges: croise(cb, eb) };
}

async function awin() {
  const get = async (chemin) => {
    const r = await fetch(`https://api.awin.com/publishers/${AWIN_ID}/${chemin}`, { headers: { Authorization: `Bearer ${AWIN}` } });
    if (!r.ok) throw new Error(`awin ${chemin.split("?")[0]} ${r.status} ${(await r.text()).slice(0, 200)}`);
    return r.json();
  };
  // Sans pays : Joybuy (Benelux) et Simbye ne sont pas rangés en Belgique chez Awin et manquaient ici.
  const prog = async (rel) => (await get(`programmes?relationship=${rel}`)).map((p) => ({ id: p.id, nom: p.name }));
  const publics = { rejoints: await prog("joined"), enAttente: await prog("pending") };
  // Programmes belges refusés ou jamais demandés : de quoi choisir où (re)postuler. Noms et secteurs seulement, aucun chiffre.
  const autres = async (rel) => (await get(`programmes?relationship=${rel}&countryCode=BE`)).map((p) => ({ id: p.id, nom: p.name, secteur: p.primarySector?.name ?? p.primaryRegion?.name ?? null }));
  publics.refuses = await autres("rejected").catch(() => null);
  publics.nonRejoints = await autres("notjoined").catch(() => null);
  // Transactions des 7 derniers jours (les ventes arrivent avec retard), regroupées par statut.
  const debut = new Date(Date.parse(jour) - 6 * 864e5).toISOString().slice(0, 10);
  const tx = await get(`transactions/?startDate=${debut}T00:00:00&endDate=${jour}T23:59:59&timezone=UTC&dateType=transaction`);
  const revenus = { periode: [debut, jour], ventes: tx.length, parStatut: {}, parProgramme: {} };
  for (const t of tx) {
    const m = Number(t.commissionAmount?.amount ?? 0), s = t.commissionStatus ?? "?", p = String(t.advertiserId);
    revenus.parStatut[s] = Math.round(((revenus.parStatut[s] ?? 0) + m) * 100) / 100;
    revenus.parProgramme[p] = Math.round(((revenus.parProgramme[p] ?? 0) + m) * 100) / 100;
  }
  // Public : nombre de ventes seulement (par statut et par programme), jamais les montants.
  const noms = Object.fromEntries([...publics.rejoints, ...publics.enAttente].map((p) => [String(p.id), p.nom]));
  const compte = (cle) => tx.reduce((o, t) => { const k = cle(t); o[k] = (o[k] ?? 0) + 1; return o; }, {});
  const ventes = { total: tx.length, parStatut: compte((t) => t.commissionStatus ?? "?"), parProgramme: compte((t) => noms[String(t.advertiserId)] ?? String(t.advertiserId)),
    parOrigine: origines(tx.map((t) => [t.clickRefs?.clickRef, 1])) };
  return { publics: { ...publics, ventes7j: ventes }, revenus };
}

// Ventes bol des 7 derniers jours, lues chez bol par le Worker (API de rapports, functions/pilote/bol.js).
// Public : le nombre de ventes par statut seulement ; les montants restent dans la base privée.
async function ventesBol() {
  const debut = new Date(Date.parse(jour) - 6 * 864e5).toISOString().slice(0, 10);
  const l = await sql("SELECT statut, SUM(quantite) AS n FROM ventes_bol WHERE jour BETWEEN ? AND ? GROUP BY 1", [debut, jour]);
  const or = origines((await sql("SELECT lien, SUM(quantite) AS n FROM ventes_bol WHERE jour BETWEEN ? AND ? GROUP BY 1", [debut, jour])).map((x) => [x.lien, x.n]));
  const dernier = (await sql("SELECT MAX(importe) AS d FROM ventes_bol"))[0]?.d ?? null;
  const synchro = (await sql("SELECT quand, etat, lignes FROM bol_synchro WHERE id = 1").catch(() => []))[0] ?? null;
  return { periode: [debut, jour], total: l.reduce((t, x) => t + x.n, 0), parStatut: Object.fromEntries(l.map((x) => [x.statut || "?", x.n])), parOrigine: or, dernierImport: dernier, synchro };
}

// Couverture par partenaire : fiches et offres suivies, à jour (8 jours), en stock, et liens à revoir sur les trois versions (scripts/audit-liens.mjs).
// Remplace « avecOffrePayante », toujours à 0 depuis que toutes les fiches viennent de magasins qui paient (23/12/2026).
function couverture() {
  const { produits, offres, nl } = lireCatalogue(fileURLToPath(new URL("../data", import.meta.url)));
  return couvertureParPartenaire(produits, offres, nl);
}

// Daisycon, par la page pilote du site (mot de passe du pilote). Public : des nombres et des noms de programmes ; montants à part.
// Cet appel renouvelle aussi le jeton Daisycon, qui expire après 30 jours sans usage.
async function daisycon() {
  const r = await fetch("https://quandacheter.com/pilote/daisycon?frais=1", { headers: { Authorization: `Basic ${Buffer.from(`pilote:${PILOTE}`).toString("base64")}`, Accept: "application/json" } });
  if (!r.ok) throw new Error(`page pilote ${r.status}`);
  const d = await r.json();
  if (d.configure === false) { sortie.manque.push("DAISYCON_CLIENT_ID et DAISYCON_CLIENT_SECRET (secrets des Workers)"); return null; }
  if (!d.connecte) { sortie.manque.push("connexion Daisycon (bouton « Connecter Daisycon » sur la page pilote)"); return null; }
  if (d.erreur) throw new Error(d.erreur);
  clicsDaisycon = d.clics?.parProgramme ?? null;
  const v = d.ventes, par = (statut) => d.programmes.filter((p) => p.statut === statut).map((p) => p.nom);
  const acceptes = d.programmes.filter((p) => p.statut === "approved" && p.lien).map(({ id, nom, lien, liensProfonds }) => ({ id, nom, lien, liensProfonds }));
  writeFileSync(new URL("../data/daisycon.json", import.meta.url), JSON.stringify({ maj: d.maj.slice(0, 10), media: d.media, acceptes }, null, 1) + "\n");
  return {
    publics: { acceptes: par("approved"), enAttente: par("open").length, refuses: par("disapproved").length,
      ventes30j: { total: v.n, enAttente: v.enAttente.n, acceptees: v.acceptees.n, refusees: v.refusees.n, parProgramme: Object.fromEntries(v.parProgramme.map((x) => [x.nom, x.n])), parOrigine: v.parOrigine ?? null } },
    revenus: { periode: [v.debut, v.fin], commission: v.commission, enAttente: v.enAttente.commission, acceptees: v.acceptees.commission, refusees: v.refusees.commission,
      parProgramme: Object.fromEntries(v.parProgramme.map((x) => [x.nom, x.commission])) },
  };
}

// Costway, par l'API Effinity. Public : des nombres ; montants à part.
const ilya30 = new Date(Date.parse(jour) - 29 * 864e5).toISOString().slice(0, 10), debutSuivi = ilya30 > DEBUT_FIABLE ? ilya30 : DEBUT_FIABLE;
async function effinity() {
  const v = await releveEffinity(process.env.EFFINITY_API_KEY, debutSuivi, jour);
  if (v.erreurClics) sortie.erreurs.push(v.erreurClics);
  return { publics: { periode: [v.debut, v.fin], clics: v.clics, ventes: { total: v.ventes, enAttente: v.enAttente.n, acceptees: v.acceptees.n, refusees: v.refusees.n, parMagasin: v.parMagasin, parOrigine: v.parOrigine } },
    revenus: { periode: [v.debut, v.fin], commission: v.commission, enAttente: v.enAttente.commission, acceptees: v.acceptees.commission, refusees: v.refusees.commission } };
}
// Chaque réseau voit-il nos clics ? (pilote/suivi.mjs). Un réseau non lu est dit « non lu », jamais compté à zéro. Daisycon : ses 30 derniers jours.
let clicsDaisycon = null;
async function suiviLiens() {
  const P = [debutSuivi, jour], site = await sql("SELECT marchand, COUNT(*) AS n FROM clics WHERE jour BETWEEN ? AND ? GROUP BY 1", P), l = [];
  const a = AWIN ? await rapportAwin(AWIN, ...P) : { erreur: "pas de clé" }; if (a.erreur) sortie.erreurs.push(`suivi : ${a.erreur}`); if (a.regionsMuettes?.length) sortie.erreurs.push(`suivi : Awin muet pour ${a.regionsMuettes.join(", ")}`);
  const rendu = new Map((a.lignes ?? []).map((x) => [String(x.advertiserId), x])), AUTRES = [{ awin: "40178", name: "Figo" }, { awin: "107814", name: "Simbye" }];
  const coolblue = [...rendu.values()].find((x) => /^coolblue be/i.test(x.advertiserName ?? "")); if (coolblue) AUTRES.push({ awin: String(coolblue.advertiserId), name: "Coolblue" });
  for (const m of [...MERCHANTS.filter((x) => /^\d+$/.test(x.awin ?? "") && !x.disabled && x.id !== "coolblue"), ...AUTRES]) { const x = rendu.get(m.awin); l.push({ magasin: m.name, reseau: "Awin", clics: a.erreur ? null : Number(x?.clicks) || 0, ventes: a.erreur ? null : Number(x?.totalNo) || 0 }); }
  const DC = [["Lotana", 17333], ["Valhalla", 16834], ["LEGO.com", 18488], ["Prime Video", 20280]], d = sortie.daisycon;
  for (const [magasin, id] of DC) l.push({ magasin, reseau: "Daisycon", clics: clicsDaisycon ? clicsDaisycon.find((x) => x.id === id)?.bruts ?? 0 : null, ventes: d ? Object.entries(d.ventes30j.parProgramme).filter(([n]) => n.toLowerCase().startsWith(magasin === "Prime Video" ? "amazon prime" : magasin.split(".")[0].toLowerCase())).reduce((t, [, n]) => t + n, 0) : null });
  const e = sortie.effinity; l.push({ magasin: "Costway", reseau: "Effinity", clics: e?.clics ?? null, ventes: e?.ventes.total ?? null });
  const b = await sql("SELECT SUM(clics) AS n FROM bol_clics WHERE jour BETWEEN ? AND ?", P).catch(() => null), v = await sql("SELECT SUM(quantite) AS n FROM ventes_bol WHERE jour BETWEEN ? AND ?", P).catch(() => null);
  l.push({ magasin: "Bol", reseau: "bol", clics: b ? b[0]?.n ?? 0 : null, ventes: v ? v[0]?.n ?? 0 : null });
  l.push({ magasin: "Amazon.fr", reseau: "Amazon", clics: null, ventes: null });
  return { periode: P, magasins: suivi(site, l) };
}

const essai = async (nom, f) => { try { return await f(); } catch (e) { sortie.erreurs.push(`${nom} : ${e.message}`); return null; } };

if (!CF || !ACC) sortie.manque.push("CLOUDFLARE_API_TOKEN et CLOUDFLARE_ACCOUNT_ID (visites et clics)");
else {
  sortie.visites = await essai("visites", visites);
  sortie.clics = await essai("clics", clics);
  if (sortie.clics) sortie.clics.comparables = await essai("taux comparables", tauxComparables);
  sortie.sections = await essai("sections", sections);
  if (sortie.sections) sortie.versions = versions;
  sortie.bol = await essai("bol", async () => { try { return await ventesBol(); } catch (e) { if (/no such table/i.test(e.message)) return null; throw e; } });
  if (sortie.visites?.belgique && sortie.clics) sortie.clics.tauxClicBE = Math.round((sortie.clics.total / sortie.visites.belgique) * 1000) / 10;
}
let revenus = null;
if (!AWIN) sortie.manque.push("AWIN_API_TOKEN (programmes acceptés et commissions Awin)");
else {
  const a = await essai("awin", awin);
  if (a) { sortie.awin = a.publics; revenus = a.revenus; }
}
if (!PILOTE) sortie.manque.push("PILOTE_MOT_DE_PASSE (lecture Daisycon par la page pilote)");
else {
  const d = await essai("daisycon", daisycon);
  if (d) { sortie.daisycon = d.publics; revenus = { ...(revenus ?? {}), daisycon: d.revenus }; }
}

if (!process.env.EFFINITY_API_KEY) sortie.manque.push("EFFINITY_API_KEY (ventes Costway)");
else {
  const e = await essai("effinity", effinity);
  if (e) { sortie.effinity = e.publics; revenus = { ...(revenus ?? {}), effinity: e.revenus }; }
}
if (CF && ACC) sortie.suivi = await essai("suivi", suiviLiens);
sortie.couverture = await essai("couverture", async () => couverture());
writeFileSync(new URL(`${jour}.json`, dir), JSON.stringify(sortie, null, 1) + "\n");
if (revenus) writeFileSync(new URL(`${jour}.revenus.json`, dir), JSON.stringify(revenus) + "\n");
// Cumuls depuis le premier relevé, mois par mois (vue Chiffres de la page pilote) : un seul fichier à lire pour elle.
try {
  const mois = {}, total = { jours: 0, visites: 0, belgique: 0, clics: 0, payes: 0 }, sources = {};
  const fichiers = readdirSync(dir).filter((f) => /^\d{4}-\d\d-\d\d\.json$/.test(f)).sort();
  for (const f of fichiers) {
    const j = JSON.parse(readFileSync(new URL(f, dir), "utf8")), m = (mois[f.slice(0, 7)] ??= { jours: 0, visites: 0, belgique: 0, clics: 0, payes: 0 });
    for (const x of [m, total]) { x.jours++; x.visites += j.visites?.total ?? 0; x.belgique += j.visites?.belgique ?? 0; x.clics += j.clics?.total ?? 0; x.payes += j.clics?.payes ?? 0; }
    for (const { source, visites } of j.visites?.sourcesBE ?? []) if (!/^(localhost|127\.)/.test(source ?? "")) sources[source || "(direct)"] = (sources[source || "(direct)"] ?? 0) + visites;
  }
  writeFileSync(new URL("cumul.json", dir), JSON.stringify({ genere: sortie.genere, debut: fichiers[0]?.slice(0, 10) ?? null, fin: fichiers.at(-1)?.slice(0, 10) ?? null, total, mois,
    sourcesBE: Object.entries(sources).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([source, visites]) => ({ source, visites })) }, null, 1) + "\n");
} catch (e) { sortie.erreurs.push("cumul : " + e.message); }
console.log(`Métriques du ${jour} : visites BE ${sortie.visites?.belgique ?? "?"}, clics ${sortie.clics?.total ?? "?"}, payés ${sortie.clics?.partPayee ?? "?"} %.`);
if (sortie.manque.length) console.log("Manque :", sortie.manque.join(" ; "));
if (sortie.erreurs.length) console.log("Erreurs :", sortie.erreurs.join(" ; "));
