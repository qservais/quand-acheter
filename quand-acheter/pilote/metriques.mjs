// Métriques de la veille pour le pilote : visites (Cloudflare Web Analytics), clics marchands (D1 « clics »),
// programmes Awin. Écrit pilote/metriques/<jour>.json (public, chiffres agrégés seulement) et, si Awin répond,
// pilote/metriques/<jour>.revenus.json (montants : le workflow le chiffre puis efface la version en clair).
// Sans clé, écrit quand même le fichier, avec la liste de ce qui manque. Ne plante jamais.
import { writeFileSync, mkdirSync, readdirSync, readFileSync } from "node:fs";

const jour = process.argv[2] || new Date(Date.now() - 864e5).toISOString().slice(0, 10);
const { CLOUDFLARE_API_TOKEN: CF, CLOUDFLARE_ACCOUNT_ID: ACC, AWIN_API_TOKEN: AWIN } = process.env;
const D1 = "0370363f-79f1-4157-b4c7-3db010b64a5c", AWIN_ID = "3171293";
// Marchands dont le lien rapporte une commission. À compléter quand un programme Awin est accepté.
const PAYANTS = [/coolblue/i, /\bbol\b/i, /amazon/i];

const sortie = { jour, genere: new Date().toISOString(), visites: null, clics: null, awin: null, couverture: null, manque: [], erreurs: [] };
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
  const v = { total: 0, belgique: 0, parSite: {}, parPays: {}, pagesBE: [], sourcesBE: [], appareilsBE: {} };
  for (const g of a.pays ?? []) {
    const n = g.sum.visits, site = g.dimensions.requestHost.replace(/^www\./, ""), p = g.dimensions.countryName;
    v.total += n; v.parPays[p] = (v.parPays[p] ?? 0) + n;
    v.parSite[site] ??= { total: 0, belgique: 0 }; v.parSite[site].total += n;
    if (p === "BE") { v.belgique += n; v.parSite[site].belgique += n; }
  }
  v.parPays = Object.fromEntries(Object.entries(v.parPays).sort((x, y) => y[1] - x[1]).slice(0, 10));
  v.pagesBE = (a.pages ?? []).map((g) => ({ site: g.dimensions.requestHost.replace(/^www\./, ""), page: g.dimensions.requestPath, visites: g.sum.visits }));
  v.sourcesBE = (a.sources ?? []).map((g) => ({ source: g.dimensions.refererHost || "(direct)", visites: g.sum.visits }));
  for (const g of a.appareils ?? []) v.appareilsBE[g.dimensions.deviceType] = g.sum.visits;
  return v;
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

async function awin() {
  const get = async (chemin) => {
    const r = await fetch(`https://api.awin.com/publishers/${AWIN_ID}/${chemin}`, { headers: { Authorization: `Bearer ${AWIN}` } });
    if (!r.ok) throw new Error(`awin ${chemin.split("?")[0]} ${r.status} ${(await r.text()).slice(0, 200)}`);
    return r.json();
  };
  const prog = async (rel) => (await get(`programmes?relationship=${rel}&countryCode=BE`)).map((p) => ({ id: p.id, nom: p.name }));
  const publics = { rejoints: await prog("joined"), enAttente: await prog("pending") };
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
  const ventes = { total: tx.length, parStatut: compte((t) => t.commissionStatus ?? "?"), parProgramme: compte((t) => noms[String(t.advertiserId)] ?? String(t.advertiserId)) };
  return { publics: { ...publics, ventes7j: ventes }, revenus };
}

// Ventes bol des 7 derniers jours, importées par le propriétaire sur la page pilote (rapport de l'espace partenaire).
// Public : le nombre de ventes par statut seulement ; les montants restent dans la base privée.
async function ventesBol() {
  const debut = new Date(Date.parse(jour) - 6 * 864e5).toISOString().slice(0, 10);
  const l = await sql("SELECT statut, SUM(quantite) AS n FROM ventes_bol WHERE jour BETWEEN ? AND ? GROUP BY 1", [debut, jour]);
  const dernier = (await sql("SELECT MAX(importe) AS d FROM ventes_bol"))[0]?.d ?? null;
  return { periode: [debut, jour], total: l.reduce((t, x) => t + x.n, 0), parStatut: Object.fromEntries(l.map((x) => [x.statut || "?", x.n])), dernierImport: dernier };
}

// Couverture : fiches à jour par marchand, et combien ont aussi un prix récent chez un marchand qui paie (bol…).
function couverture() {
  const racine = new URL("../data/", import.meta.url), off = JSON.parse(readFileSync(new URL("offers.json", racine), "utf8")).offers ?? {};
  const paye = (id) => ["coolblue", "bol", "amazon"].includes(id), recent = (d) => Date.now() - Date.parse(d) < 8 * 864e5;
  const c = {};
  for (const f of readdirSync(new URL("products/", racine))) {
    const p = JSON.parse(readFileSync(new URL(`products/${f}`, racine), "utf8"));
    if (Date.now() - Date.parse(p.lastSeen) > 3 * 864e5) continue;
    const m = (c[p.merchant] ??= { fiches: 0, avecOffrePayante: 0 }); m.fiches++;
    if (!paye(p.merchant) && Object.entries(off[p.id] ?? {}).some(([id, o]) => paye(id) && recent(o.d))) m.avecOffrePayante++;
  }
  return c;
}

const essai = async (nom, f) => { try { return await f(); } catch (e) { sortie.erreurs.push(`${nom} : ${e.message}`); return null; } };

if (!CF || !ACC) sortie.manque.push("CLOUDFLARE_API_TOKEN et CLOUDFLARE_ACCOUNT_ID (visites et clics)");
else {
  sortie.visites = await essai("visites", visites);
  sortie.clics = await essai("clics", clics);
  sortie.bol = await essai("bol", async () => { try { return await ventesBol(); } catch (e) { if (/no such table/i.test(e.message)) return null; throw e; } });
  if (sortie.visites?.belgique && sortie.clics) sortie.clics.tauxClicBE = Math.round((sortie.clics.total / sortie.visites.belgique) * 1000) / 10;
}
let revenus = null;
if (!AWIN) sortie.manque.push("AWIN_API_TOKEN (programmes acceptés et commissions Awin)");
else {
  const a = await essai("awin", awin);
  if (a) { sortie.awin = a.publics; revenus = a.revenus; }
}

sortie.couverture = await essai("couverture", async () => couverture());
writeFileSync(new URL(`${jour}.json`, dir), JSON.stringify(sortie, null, 1) + "\n");
if (revenus) writeFileSync(new URL(`${jour}.revenus.json`, dir), JSON.stringify(revenus) + "\n");
console.log(`Métriques du ${jour} : visites BE ${sortie.visites?.belgique ?? "?"}, clics ${sortie.clics?.total ?? "?"}, payés ${sortie.clics?.partPayee ?? "?"} %.`);
if (sortie.manque.length) console.log("Manque :", sortie.manque.join(" ; "));
if (sortie.erreurs.length) console.log("Erreurs :", sortie.erreurs.join(" ; "));
