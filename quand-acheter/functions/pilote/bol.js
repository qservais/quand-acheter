// Ventes bol, importées depuis le rapport de commandes de l'espace partenaire (fichier .xlsx lu par le navigateur).
// bol n'offre pas d'API pour ces chiffres : le propriétaire dépose le fichier sur la page pilote (protégée par _middleware.js).
// Les montants restent dans la base D1 « clics » (privée) ; le relevé du matin n'en publie que le nombre de ventes.
// POST : ajoute ou met à jour des lignes (par OrderItemId). GET : les 90 derniers jours.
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

export async function onRequestGet({ env }) {
  const db = env.CLICS;
  await db.prepare(TABLE_BOL).run();
  const depuis = new Date(Date.now() - 90 * 864e5).toISOString().slice(0, 10);
  const { results } = await db.prepare("SELECT * FROM ventes_bol WHERE jour >= ? ORDER BY heure DESC, jour DESC LIMIT 500").bind(depuis).all();
  const dernier = await db.prepare("SELECT MAX(importe) AS d FROM ventes_bol").first("d");
  return json(200, { ventes: results, dernierImport: dernier });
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
  const st = db.prepare(`INSERT INTO ventes_bol (item, commande, jour, heure, produit, produit_id, categorie, lien, quantite, prix_ht, prix_ttc, taux, commission, statut, final, approuve, importe)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(item) DO UPDATE SET quantite = excluded.quantite, prix_ht = excluded.prix_ht, prix_ttc = excluded.prix_ttc, taux = excluded.taux,
      commission = excluded.commission, statut = excluded.statut, final = excluded.final, approuve = excluded.approuve, importe = excluded.importe`);
  await db.batch(lignes.map((l) => st.bind(...l, maintenant)));
  const apres = await db.prepare("SELECT COUNT(*) AS n FROM ventes_bol").first("n");
  return json(200, { lues: lignes.length, nouvelles: apres - avant, ignorees: b.lignes.length - lignes.length });
}
