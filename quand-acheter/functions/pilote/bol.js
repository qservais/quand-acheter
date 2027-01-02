// Ventes bol, lues par l'API de rapports du programme partenaire (affiliate reports v2). bol donne une clé par API : celle-ci
// (BOL_RAPPORT_ID / BOL_RAPPORT_SECRET, portée « affiliate-reports-api ») n'ouvre pas le catalogue, et inversement. Deux fois par jour par le déclencheur du Worker (worker/index.js), et à l'ouverture
// de la vue Ventes si la dernière lecture date de plus d'une heure. Le dépôt du rapport .xlsx sur la page pilote reste un secours.
// Les montants restent dans la base D1 « clics » (privée) ; le relevé du matin n'en publie que le nombre de ventes.
// POST : ajoute ou met à jour des lignes (par OrderItemId). GET : les 90 derniers jours.
// Jeton de l'API de rapports, gardé tant qu'il est valable (bol bannit les demandes de jeton répétées) : en mémoire, puis dans le KV
// DEMANDES (bol:jeton-rapports). Jeton refusé : noté dans bol:jeton-rapports-ko, plus de demande pendant 15 min (1 h si les identifiants sont en cause).
let jeton = null;
async function token(env) {
  if (jeton && jeton.fin > Date.now()) return jeton.t;
  const kv = env.DEMANDES, [k, ko] = kv ? await Promise.all([kv.get("bol:jeton-rapports", "json"), kv.get("bol:jeton-rapports-ko")]).catch(() => []) : [];
  if (k?.t && k.fin > Date.now()) { jeton = k; return k.t; }
  if (Number(ko) > Date.now()) throw new Error("jeton bol refusé, nouvel essai plus tard");
  const r = await fetch("https://login.bol.com/token?grant_type=client_credentials", { method: "POST",
    headers: { Authorization: `Basic ${btoa(`${env.BOL_RAPPORT_ID}:${env.BOL_RAPPORT_SECRET}`)}`, Accept: "application/json", "Content-Length": "0" } });
  let b = null; try { b = await r.json(); } catch { /* réponse illisible */ }
  if (!r.ok || typeof b?.access_token !== "string") {
    const s = [401, 403, 404].includes(r.status) ? 3600 : 900; console.error("bol jeton rapports", r.status);
    await kv?.put("bol:jeton-rapports-ko", String(Date.now() + s * 1000), { expirationTtl: s }).catch(() => {});
    throw new Error(`jeton bol ${r.status}`);
  }
  const s = Math.max(90, Number(b.expires_in) || 300); jeton = { t: b.access_token, fin: Date.now() + (s - 30) * 1000 };
  await kv?.put("bol:jeton-rapports", JSON.stringify(jeton), { expirationTtl: Math.max(60, s - 60) }).catch(() => console.error("bol jeton rapports : écriture KV impossible"));
  return jeton.t;
}
const H = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
const json = (status, o) => new Response(JSON.stringify(o), { status, headers: H });
export const TABLE_BOL = `CREATE TABLE IF NOT EXISTS ventes_bol (item TEXT PRIMARY KEY, commande TEXT NOT NULL, jour TEXT NOT NULL, heure TEXT NOT NULL DEFAULT '',
  produit TEXT NOT NULL DEFAULT '', produit_id TEXT NOT NULL DEFAULT '', categorie TEXT NOT NULL DEFAULT '', lien TEXT NOT NULL DEFAULT '',
  quantite INTEGER NOT NULL DEFAULT 1, prix_ht REAL, prix_ttc REAL, taux REAL, commission REAL, statut TEXT NOT NULL DEFAULT '',
  final INTEGER NOT NULL DEFAULT 0, approuve INTEGER NOT NULL DEFAULT 0, importe TEXT NOT NULL)`;
const MAX_LIGNES = 500, MAX_OCTETS = 400_000;

const texte = (v, n) => String(v ?? "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n);
const nombre = (v) => { const x = Number(String(v ?? "").replace(",", ".")); return Number.isFinite(x) && Math.abs(x) < 1e7 ? Math.round(x * 100) / 100 : null; };
const bit = (v) => (["1", "true", "ja", "yes", "oui"].includes(String(v ?? "").trim().toLowerCase()) ? 1 : 0);

function ligne(l) {
  const item = texte(l.item, 40), commande = texte(l.commande, 40), jour = texte(l.jour, 10);
  if (!/^[\w-]{1,40}$/.test(item) || !commande || !/^\d{4}-\d{2}-\d{2}$/.test(jour)) return null;
  const q = Math.round(Number(l.quantite));
  return [item, commande, jour, texte(l.heure, 25), texte(l.produit, 300), texte(l.produitId, 40), texte(l.categorie, 80), texte(l.lien, 80),
    Number.isFinite(q) && q > 0 && q < 1000 ? q : 1, nombre(l.prixHt), nombre(l.prixTtc), nombre(l.taux), nombre(l.commission), texte(l.statut, 40), bit(l.final), bit(l.approuve)];
}

// Clics vus par bol, par jour et par provenance (rapport « promotion ») : comparés à ceux du site par pilote/suivi.mjs. Aucun montant gardé ici.
export const TABLE_CLICS_BOL = "CREATE TABLE IF NOT EXISTS bol_clics (jour TEXT NOT NULL, lien TEXT NOT NULL, clics INTEGER NOT NULL, PRIMARY KEY (jour, lien))";
export function clicsBol(items) {
  const m = new Map();
  for (const x of items ?? []) { const jour = String(x.date ?? "").slice(0, 10), n = Math.round(Number(x.clicks)) || 0; if (!/^\d{4}-\d{2}-\d{2}$/.test(jour) || n <= 0) continue;
    const k = `${jour}|${texte(x.subId || x.name, 80)}`; m.set(k, (m.get(k) ?? 0) + n); }
  return [...m].map(([k, n]) => [k.slice(0, 10), k.slice(11), n]);
}
const TABLE_SYNCHRO = "CREATE TABLE IF NOT EXISTS bol_synchro (id INTEGER PRIMARY KEY CHECK (id = 1), quand TEXT NOT NULL, etat TEXT NOT NULL, lignes INTEGER NOT NULL DEFAULT 0)";
const INSERER = `INSERT INTO ventes_bol (item, commande, jour, heure, produit, produit_id, categorie, lien, quantite, prix_ht, prix_ttc, taux, commission, statut, final, approuve, importe)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(item) DO UPDATE SET quantite = excluded.quantite, prix_ht = excluded.prix_ht, prix_ttc = excluded.prix_ttc, taux = excluded.taux,
      commission = excluded.commission, statut = excluded.statut, final = excluded.final, approuve = excluded.approuve, importe = excluded.importe`;

// Lit les commandes des 90 derniers jours chez bol et les range dans ventes_bol. Note l'état dans bol_synchro.
export async function synchroBol(env) {
  const db = env.CLICS; if (!db || !env.BOL_RAPPORT_ID || !env.BOL_RAPPORT_SECRET) return null;
  await db.prepare(TABLE_BOL).run(); await db.prepare(TABLE_SYNCHRO).run();
  const maintenant = new Date().toISOString(), j = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
  let etat = "ok", n = 0;
  try {
    const r = await fetch(`https://api.bol.com/marketing/affiliate/reports/v2/order-report?startDate=${j(90)}&endDate=${j(0)}`,
      { headers: { Authorization: `Bearer ${await token(env)}`, Accept: "application/json", "Accept-Language": "nl" } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const items = (await r.json())?.items ?? [];
    const lignes = items.map((x) => ligne({ item: x.orderItemId ?? `${x.orderId}-${x.productId}`, commande: x.orderId, jour: x.orderDate, heure: x.orderDateTime,
      produit: x.productTitle, produitId: x.productId, categorie: x.chunkName, lien: x.subId || x.name, quantite: x.quantity, prixHt: x.priceExclVat,
      prixTtc: x.priceInclVat, taux: x.commissionPercentage, commission: x.commission, statut: x.status, final: x.statusFinal, approuve: x.approvedForPayment })).filter(Boolean);
    for (let i = 0; i < lignes.length; i += 50) await db.batch(lignes.slice(i, i + 50).map((l) => db.prepare(INSERER).bind(...l, maintenant)));
    n = lignes.length;
    // Une panne du rapport des clics ne change pas l'état des ventes.
    try {
      const c = await fetch(`https://api.bol.com/marketing/affiliate/reports/v2/promotion-report?startDate=${j(30)}&endDate=${j(0)}`,
        { headers: { Authorization: `Bearer ${await token(env)}`, Accept: "application/json", "Accept-Language": "nl" } });
      if (!c.ok) throw new Error(`HTTP ${c.status}`);
      const l = clicsBol((await c.json())?.items); await db.prepare(TABLE_CLICS_BOL).run();
      const poser = db.prepare("INSERT INTO bol_clics (jour, lien, clics) VALUES (?, ?, ?) ON CONFLICT(jour, lien) DO UPDATE SET clics = excluded.clics");
      for (let i = 0; i < l.length; i += 50) await db.batch(l.slice(i, i + 50).map((x) => poser.bind(...x)));
    } catch (e) { console.error(JSON.stringify({ m: "bol clics", e: String(e?.message ?? e) })); }
  } catch (e) { etat = String(e?.message ?? e).slice(0, 120); }
  await db.prepare("INSERT INTO bol_synchro (id, quand, etat, lignes) VALUES (1, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET quand = excluded.quand, etat = excluded.etat, lignes = excluded.lignes").bind(maintenant, etat, n).run();
  return { etat, lignes: n };
}

export async function onRequestGet({ env }) {
  const db = env.CLICS;
  await db.prepare(TABLE_BOL).run(); await db.prepare(TABLE_SYNCHRO).run();
  let synchro = await db.prepare("SELECT quand, etat, lignes FROM bol_synchro WHERE id = 1").first();
  if (!synchro || Date.now() - Date.parse(synchro.quand) > 36e5) { await synchroBol(env); synchro = await db.prepare("SELECT quand, etat, lignes FROM bol_synchro WHERE id = 1").first(); }
  const depuis = new Date(Date.now() - 90 * 864e5).toISOString().slice(0, 10);
  const { results } = await db.prepare("SELECT * FROM ventes_bol WHERE jour >= ? ORDER BY heure DESC, jour DESC LIMIT 500").bind(depuis).all();
  const dernier = await db.prepare("SELECT MAX(importe) AS d FROM ventes_bol").first("d");
  return json(200, { ventes: results, dernierImport: dernier, synchro });
}

export async function onRequestPost({ request, env }) {
  const db = env.CLICS, u = new URL(request.url);
  // Le navigateur renvoie le mot de passe tout seul : on n'accepte que les envois faits depuis la page elle-même.
  if (request.headers.get("Origin") !== u.origin || (request.headers.get("Sec-Fetch-Site") ?? "same-origin") !== "same-origin") return json(403, { erreur: "origine" });
  if (!(request.headers.get("Content-Type") ?? "").startsWith("application/json")) return json(415, { erreur: "format" });
  const t = await request.text(); if (t.length > MAX_OCTETS) return json(413, { erreur: "fichier trop gros" });
  let b; try { b = JSON.parse(t); } catch { return json(400, { erreur: "format" }); }
  if (!Array.isArray(b?.lignes) || !b.lignes.length || b.lignes.length > MAX_LIGNES) return json(400, { erreur: "aucune ligne lisible" });
  const lignes = b.lignes.map(ligne).filter(Boolean);
  if (!lignes.length) return json(400, { erreur: "aucune commande reconnue" });
  await db.prepare(TABLE_BOL).run();
  const avant = await db.prepare("SELECT COUNT(*) AS n FROM ventes_bol").first("n");
  const maintenant = new Date().toISOString();
  const st = db.prepare(INSERER);
  await db.batch(lignes.map((l) => st.bind(...l, maintenant)));
  const apres = await db.prepare("SELECT COUNT(*) AS n FROM ventes_bol").first("n");
  return json(200, { lues: lignes.length, nouvelles: apres - avant, ignorees: b.lignes.length - lignes.length });
}
