// Accès du serveur OVH aux abonnements des notifications (scripts/push-envoi.mjs). Worker quandacheter.com seulement :
// sa base D1 contient les abonnés des deux sites. En-tête Authorization: Bearer <PUSH_LOT_CLE>.
// Clé absente côté Worker, clé fausse ou trop d'essais : la même page 404 qu'une adresse inconnue (rien ne trahit l'existence de cette adresse).
// GET ?apres=<id>&n=500 → { abonnes: [{ id, site, endpoint, p256dh, auth, produits: [[adresse, référence]] }], suite: <dernier id> | null }, par id croissant.
//   La première page (sans « apres ») supprime d'abord les abonnements non mis à jour depuis 400 jours.
// POST { maj: [[id, [[adresse, prix annoncé]]]], morts: [id], compteurs: { <site>: { "push-envoi": n, "push-mort": n } } } → { etat, maj, morts }
//   maj : pour chaque produit annoncé, la référence devient min(référence, prix annoncé) ; les autres produits, et ceux que le visiteur
//   a changés entre-temps, restent tels quels. morts : abonnements supprimés (404 ou 410 du service push).
import { preparer, compter, lireProduits } from "./push.js";
const MAX_OCTETS = 1_000_000, MAX_IP = 120, MAX_LIGNES = 5000, GARDE = 400;
const SITES = ["quandacheter.com", "wanneerkopen.com"], EVENEMENTS = ["push-envoi", "push-mort"], ID = /^[0-9a-f]{64}$/;
const H = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'", "Referrer-Policy": "no-referrer" };
const rep = (status, body) => new Response(JSON.stringify(body), { status, headers: H });
const te = new TextEncoder();

// Exactement ce que le Worker répond pour une adresse sans fichier.
const introuvable = (request, env) => (env.ASSETS ? env.ASSETS.fetch(new Request(request.url, { method: "GET" })) : new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } }));

async function tropDeDemandes(request) {
  const ip = request.headers.get("CF-Connecting-IP") ?? "", heure = new Date().toISOString().slice(0, 13);
  const b = await crypto.subtle.digest("SHA-256", te.encode(`push-lot|${heure}|${ip}`)), h = [...new Uint8Array(b)].slice(0, 12).map((x) => x.toString(16).padStart(2, "0")).join("");
  const k = new Request(`${new URL(request.url).origin}/api/push-lot-ip/${h}`), n = Number(await (await caches.default.match(k))?.text()) || 0;
  if (n >= MAX_IP) return true;
  await caches.default.put(k, new Response(String(n + 1), { headers: { "Cache-Control": "public, max-age=3600" } })); return false;
}
// Comparaison en temps constant : HMAC (clé tirée au hasard) des deux valeurs, puis comparaison de toutes les octets.
async function autorise(request, env) {
  const cle = env.PUSH_LOT_CLE; if (typeof cle !== "string" || cle.length < 32) return false;
  const m = /^Bearer ([\x21-\x7e]{1,300})$/.exec(request.headers.get("Authorization") ?? "");
  const k = await crypto.subtle.importKey("raw", crypto.getRandomValues(new Uint8Array(32)), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const [a, b] = await Promise.all([m?.[1] ?? "", cle].map(async (x) => new Uint8Array(await crypto.subtle.sign("HMAC", k, te.encode(x)))));
  let d = 0; for (let i = 0; i < a.length; i++) d |= a[i] ^ b[i];
  return !!m && d === 0;
}
async function garde(request, env) { return env.LANGUE !== "nl" && !!env.CLICS && !(await tropDeDemandes(request)) && (await autorise(request, env)); }

export async function onRequestGet({ request, env }) {
  if (!(await garde(request, env))) return introuvable(request, env);
  try {
    const db = env.CLICS, u = new URL(request.url), apres = u.searchParams.get("apres") ?? "";
    const n = Math.min(1000, Math.max(1, Number.parseInt(u.searchParams.get("n") ?? "", 10) || 500));
    if (apres && !ID.test(apres)) return rep(400, { etat: "apres" });
    await preparer(db);
    if (!apres) await db.prepare("DELETE FROM push_abonnes WHERE maj < ?").bind(new Date(Date.now() - GARDE * 864e5).toISOString()).run();
    const { results = [] } = await db.prepare("SELECT id, site, endpoint, p256dh, auth, produits FROM push_abonnes WHERE id > ? ORDER BY id LIMIT ?").bind(apres, n).all();
    const abonnes = results.map((r) => ({ id: r.id, site: r.site, endpoint: r.endpoint, p256dh: r.p256dh, auth: r.auth, produits: lireProduits(r.produits) }));
    return rep(200, { abonnes, suite: abonnes.length === n ? abonnes.at(-1).id : null });
  } catch (e) { console.error("push-lot", String(e).slice(0, 200)); return rep(500, { etat: "erreur" }); }
}

const prixValide = (p) => typeof p === "number" && Number.isFinite(p) && p > 0 && p < 100000;
const majValide = (x) => Array.isArray(x) && x.length === 2 && typeof x[0] === "string" && ID.test(x[0]) && Array.isArray(x[1]) && x[1].length <= 60
  && x[1].every((p) => Array.isArray(p) && typeof p[0] === "string" && /^[a-z0-9-]{3,160}$/.test(p[0]) && prixValide(p[1]));
const compteursValides = (c) => c === undefined || (!!c && typeof c === "object" && !Array.isArray(c) && Object.entries(c).every(([s, e]) => SITES.includes(s) && !!e && typeof e === "object"
  && Object.entries(e).every(([k, n]) => EVENEMENTS.includes(k) && Number.isInteger(n) && n >= 0 && n <= 1e6)));

export async function onRequestPost({ request, env }) {
  if (!(await garde(request, env))) return introuvable(request, env);
  try {
    const db = env.CLICS;
    if (!/^application\/json\b/i.test(request.headers.get("Content-Type") ?? "")) return rep(415, { etat: "format" });
    const txt = await request.text(); if (txt.length > MAX_OCTETS) return rep(413, { etat: "taille" });
    let b; try { b = JSON.parse(txt); } catch { return rep(400, { etat: "format" }); }
    if (!b || typeof b !== "object" || Array.isArray(b)) return rep(400, { etat: "format" });
    const maj = b.maj ?? [], morts = b.morts ?? [];
    if (!Array.isArray(maj) || maj.length > MAX_LIGNES || !maj.every(majValide)) return rep(400, { etat: "maj" });
    if (!Array.isArray(morts) || morts.length > MAX_LIGNES || !morts.every((x) => typeof x === "string" && ID.test(x))) return rep(400, { etat: "morts" });
    if (!compteursValides(b.compteurs)) return rep(400, { etat: "compteurs" });
    await preparer(db);
    let nMaj = 0, nMorts = 0;
    for (let i = 0; i < maj.length; i += 50) {
      const t = maj.slice(i, i + 50);
      const { results = [] } = await db.prepare(`SELECT id, produits FROM push_abonnes WHERE id IN (${t.map(() => "?").join(", ")})`).bind(...t.map((x) => x[0])).all();
      const actuels = new Map(results.map((r) => [r.id, lireProduits(r.produits)]));
      const q = t.filter(([id]) => actuels.has(id)).map(([id, annonces]) => {
        const a = new Map(annonces);
        return db.prepare("UPDATE push_abonnes SET produits = ? WHERE id = ?").bind(JSON.stringify(actuels.get(id).map(([s, ref]) => [s, a.has(s) ? Math.min(ref, a.get(s)) : ref])), id);
      });
      if (q.length) await db.batch(q); nMaj += q.length;
    }
    for (let i = 0; i < morts.length; i += 50) {
      const t = morts.slice(i, i + 50);
      const r = await db.prepare(`DELETE FROM push_abonnes WHERE id IN (${t.map(() => "?").join(", ")})`).bind(...t).run();
      nMorts += r?.meta?.changes ?? 0;
    }
    for (const [site, e] of Object.entries(b.compteurs ?? {})) for (const [ev, n] of Object.entries(e)) await compter(db, site, ev, n);
    return rep(200, { etat: "ok", maj: nMaj, morts: nMorts });
  } catch (e) { console.error("push-lot", String(e).slice(0, 200)); return rep(500, { etat: "erreur" }); }
}
