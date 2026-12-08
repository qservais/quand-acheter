// Notifications de baisse de prix (Web Push). Inactif (503) tant que la clé publique VAPID n'est pas rangée (scripts/cles-alertes.mjs).
// GET → { cle } : clé publique pour PushManager.subscribe.
// POST (JSON, même origine) :
//   { abonnement: { endpoint, keys: { p256dh, auth } }, produits: [{ s, p }] } → enregistre ou remplace (0 à 60 produits) ;
//   { stop: true, endpoint } → supprime ;
//   { ancien, abonnement } → nouvel abonnement du navigateur (pushsubscriptionchange) : les produits de l'ancien passent au nouveau.
// Gardé : l'adresse du service push et ses clés, les produits et leur prix de référence. Ni adresse IP, ni navigateur, ni identité.
// Envoi : chaque matin depuis le serveur OVH (scripts/push-envoi.mjs), qui lit et met à jour les abonnements par /api/push/lot.
import { endpointValide, clesValides, clePublique } from "../push/webpush.js";
const MAX_OCTETS = 12000, MAX_IP = 30, MAX_PRODUITS = 60;
const H = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'", "Referrer-Policy": "no-referrer" };
const rep = (status, body) => new Response(JSON.stringify(body), { status, headers: H });

export const TABLES = [
  "CREATE TABLE IF NOT EXISTS push_abonnes (id TEXT PRIMARY KEY, site TEXT NOT NULL, endpoint TEXT NOT NULL, p256dh TEXT NOT NULL, auth TEXT NOT NULL, produits TEXT NOT NULL, cree TEXT NOT NULL, maj TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS fidelite (jour TEXT NOT NULL, site TEXT NOT NULL, evenement TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (jour, site, evenement))",
];
let pret = false;
export async function preparer(db) { if (!pret) { await db.batch(TABLES.map((t) => db.prepare(t))); pret = true; } }
// Compteur agrégé par jour : une erreur ici ne fait jamais échouer la requête.
export async function compter(db, site, evenement, n = 1) {
  if (!n) return;
  try { await db.prepare("INSERT INTO fidelite (jour, site, evenement, n) VALUES (?, ?, ?, ?) ON CONFLICT(jour, site, evenement) DO UPDATE SET n = n + excluded.n").bind(new Date().toISOString().slice(0, 10), site, evenement, n).run(); } catch {}
}
export async function idDe(endpoint) { return [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(endpoint)))].map((x) => x.toString(16).padStart(2, "0")).join(""); }

async function tropDeDemandes(request) {
  const ip = request.headers.get("CF-Connecting-IP") ?? "", heure = new Date().toISOString().slice(0, 13);
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`push|${heure}|${ip}`)), h = [...new Uint8Array(b)].slice(0, 12).map((x) => x.toString(16).padStart(2, "0")).join("");
  const k = new Request(`${new URL(request.url).origin}/api/push-ip/${h}`), n = Number(await (await caches.default.match(k))?.text()) || 0;
  if (n >= MAX_IP) return true;
  await caches.default.put(k, new Response(String(n + 1), { headers: { "Cache-Control": "public, max-age=3600" } })); return false;
}
// Abonnement du navigateur → { endpoint normalisé, p256dh, auth }, ou null.
function abonnementValide(a) {
  if (!a || typeof a !== "object") return null;
  const endpoint = endpointValide(a.endpoint); if (!endpoint || !clesValides(a.keys)) return null;
  return { endpoint, p256dh: a.keys.p256dh.replace(/=+$/, ""), auth: a.keys.auth.replace(/=+$/, "") };
}
// Produits → [[adresse, prix de référence]] sans doublon, ou null si la liste est mal formée.
function produitsValides(l) {
  if (!Array.isArray(l) || l.length > MAX_PRODUITS) return null;
  const m = new Map();
  for (const x of l) {
    if (!x || typeof x.s !== "string" || !/^[a-z0-9-]{3,160}$/.test(x.s) || typeof x.p !== "number" || !Number.isFinite(x.p) || x.p <= 0 || x.p >= 100000) return null;
    if (!m.has(x.s)) m.set(x.s, Math.round(x.p * 100) / 100);
  }
  return [...m];
}
export const lireProduits = (t) => { try { const l = JSON.parse(t); return Array.isArray(l) ? l : []; } catch { return []; } };
// Fusion : pour un produit déjà connu, on garde la plus basse des deux références (celle d'une notification déjà envoyée
// est plus basse que le prix noté par le navigateur au moment du suivi : la même baisse n'est pas annoncée deux fois).
function fusionner(nouveaux, anciens) {
  const a = new Map(anciens);
  return nouveaux.map(([s, p]) => [s, a.has(s) && a.get(s) > 0 ? Math.min(p, a.get(s)) : p]);
}

export async function onRequestGet({ env }) {
  if (!clePublique(env)) return rep(503, { etat: "ferme" });
  return new Response(JSON.stringify({ cle: env.VAPID_PUBLIC }), { status: 200, headers: { ...H, "Cache-Control": "public, max-age=3600" } });
}

export async function onRequestPost({ request, env }) {
  try {
    const db = env.CLICS; if (!db || !clePublique(env)) return rep(503, { etat: "ferme" });
    const u = new URL(request.url);
    if (request.headers.get("Origin") !== u.origin) return rep(403, { etat: "origine" });
    const fs = request.headers.get("Sec-Fetch-Site"); if (fs && fs !== "same-origin") return rep(403, { etat: "origine" });
    if (!/^application\/json\b/i.test(request.headers.get("Content-Type") ?? "")) return rep(415, { etat: "format" });
    if (Number(request.headers.get("Content-Length") ?? 0) > MAX_OCTETS) return rep(413, { etat: "taille" });
    const txt = await request.text(); if (txt.length > MAX_OCTETS) return rep(413, { etat: "taille" });
    let b; try { b = JSON.parse(txt); } catch { return rep(400, { etat: "format" }); }
    if (!b || typeof b !== "object" || Array.isArray(b)) return rep(400, { etat: "format" });

    // Validation complète avant toute écriture.
    let action, ab = null, produits = null, ancien = null;
    if (b.stop === true) { action = "stop"; ancien = endpointValide(b.endpoint); if (!ancien) return rep(400, { etat: "endpoint" }); }
    else if (b.ancien !== undefined) {
      action = "transfert"; ancien = endpointValide(b.ancien); ab = abonnementValide(b.abonnement);
      if (!ancien || !ab) return rep(400, { etat: "endpoint" });
    } else {
      action = "inscription"; ab = abonnementValide(b.abonnement); if (!ab) return rep(400, { etat: "endpoint" });
      produits = produitsValides(b.produits ?? []); if (!produits) return rep(400, { etat: "produits" });
    }
    if (await tropDeDemandes(request)) return rep(429, { etat: "limite" });
    await preparer(db);
    const site = u.hostname.replace(/^www\./, ""), maintenant = new Date().toISOString();

    if (action === "stop") {
      const r = await db.prepare("DELETE FROM push_abonnes WHERE id = ? AND site = ?").bind(await idDe(ancien), site).run();
      if (r?.meta?.changes) await compter(db, site, "push-arret");
      return rep(200, { etat: "ok" });
    }
    const id = await idDe(ab.endpoint);
    const avant = await db.prepare("SELECT produits FROM push_abonnes WHERE id = ? AND site = ?").bind(id, site).first();
    let liste;
    if (action === "transfert") {
      const idAncien = await idDe(ancien);
      const vieux = idAncien === id ? null : await db.prepare("SELECT produits FROM push_abonnes WHERE id = ? AND site = ?").bind(idAncien, site).first();
      liste = fusionner(lireProduits(vieux?.produits ?? "[]"), lireProduits(avant?.produits ?? "[]")).slice(0, MAX_PRODUITS);
      if (avant) { const deja = new Set(liste.map((x) => x[0])); liste = [...liste, ...lireProduits(avant.produits).filter((x) => !deja.has(x[0]))].slice(0, MAX_PRODUITS); }
      if (vieux) await db.prepare("DELETE FROM push_abonnes WHERE id = ? AND site = ?").bind(idAncien, site).run();
    } else liste = fusionner(produits, lireProduits(avant?.produits ?? "[]"));
    await db.prepare(`INSERT INTO push_abonnes (id, site, endpoint, p256dh, auth, produits, cree, maj) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET site = excluded.site, endpoint = excluded.endpoint, p256dh = excluded.p256dh, auth = excluded.auth, produits = excluded.produits, maj = excluded.maj`)
      .bind(id, site, ab.endpoint, ab.p256dh, ab.auth, JSON.stringify(liste), maintenant, maintenant).run();
    if (!avant) await compter(db, site, "push-abonnement");
    return rep(200, { etat: "ok" });
  } catch (e) { console.error("push", String(e).slice(0, 200)); return rep(500, { etat: "erreur" }); }
}
