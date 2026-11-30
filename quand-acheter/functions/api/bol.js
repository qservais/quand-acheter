// Prix bol en direct pour une fiche : /api/bol?fiche=<slug>. Muet (204) tant que BOL_CLIENT_ID et BOL_CLIENT_SECRET manquent.
// bol demande un prix toujours à jour : la réponse vit 5 minutes. Seule la correspondance produit (EAN) est gardée une semaine.
import { same } from "../../scripts/match.mjs";
const API = "https://api.bol.com/marketing/catalog/v1", SITE = "1565503";
const H = { "Content-Type": "application/json; charset=utf-8", "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex" };
const rep = (status, body, age = 0) => new Response(body ? JSON.stringify(body) : null, { status, headers: { ...H, "Cache-Control": age ? `public, max-age=${age}` : "no-store" } });
const lien = (u) => `https://partner.bol.com/click/click?p=2&t=url&s=${SITE}&f=TXL&url=${encodeURIComponent(u)}&name=fiche`;
let jeton = null, prises = null;
async function token(env) {
  if (jeton && jeton.fin > Date.now()) return jeton.t;
  // Un seul appel à la fois : bol bannit les demandes de jeton répétées.
  prises ??= (async () => {
    const r = await fetch("https://login.bol.com/token?grant_type=client_credentials", { method: "POST", headers: { Authorization: `Basic ${btoa(`${env.BOL_CLIENT_ID}:${env.BOL_CLIENT_SECRET}`)}`, Accept: "application/json", "Content-Length": "0" } });
    if (!r.ok) throw new Error(`jeton ${r.status}`);
    const b = await r.json(); jeton = { t: b.access_token, fin: Date.now() + (b.expires_in - 30) * 1000 }; return jeton.t;
  })().finally(() => { prises = null; });
  return prises;
}
// bol coupe l'accès au-delà de 1 200 appels par heure : on s'arrête bien avant.
const MAX_HEURE = 500;
async function compter(origin) {
  const k = new Request(`${origin}/api/bol-appels/${new Date().toISOString().slice(0, 13)}`), n = Number(await (await caches.default.match(k))?.text()) || 0;
  if (n >= MAX_HEURE) throw new Error("limite horaire");
  await caches.default.put(k, new Response(String(n + 1), { headers: { "Cache-Control": "public, max-age=3600" } }));
}
async function bol(env, path, origin) {
  for (const lang of ["fr-BE", "nl-BE"]) {
    await compter(origin);
    const r = await fetch(API + path, { headers: { Authorization: `Bearer ${await token(env)}`, Accept: "application/json", "Accept-Language": lang } });
    if (r.status === 406) continue; if (r.status === 404) return null; if (!r.ok) throw new Error(`bol ${r.status}`); return r.json();
  }
  return null;
}
// Même modèle ou rien, et un prix plausible.
export function choisir(p, results) {
  const ok = (results ?? []).filter((x) => /^\d{13}$/.test(x.ean ?? "") && x.offer?.price >= p.price * 0.55 && x.offer.price <= p.price * 1.8 && same(p.name, x.title ?? ""));
  return ok[0]?.ean ?? null;
}
export async function onRequestGet({ request, env }) {
  if (!env.BOL_CLIENT_ID || !env.BOL_CLIENT_SECRET) return rep(204);
  const url = new URL(request.url), slug = url.searchParams.get("fiche") ?? "";
  if (!/^[a-z0-9-]{3,160}$/.test(slug)) return rep(400, { erreur: "fiche" });
  try {
    const c = caches.default, kr = new Request(`${url.origin}/api/bol?fiche=${slug}`), hit = await c.match(kr); if (hit) return hit;
    const fin = async (r) => { await c.put(kr, r.clone()); return r; };
    const km = new Request(`${url.origin}/api/bol-ean2/${slug}`), known = await c.match(km); const k = known ? await known.json() : {}; let ean = k.ean, vus = k.vus;
    if (ean === undefined) {
      const list = await (await env.ASSETS.fetch(new URL("/api/products.json", url))).json(), p = list.items.find((x) => x.slug === slug);
      if (!p) return rep(404, { erreur: "inconnu" });
      const s = await bol(env, `/products/search?country-code=BE&page-size=24&include-offer=true&search-term=${encodeURIComponent(p.name.replace(/\s+/g, " ").slice(0, 120))}`, url.origin);
      ean = choisir(p, s?.results); vus = ean ? undefined : (s?.results ?? []).slice(0, 6).map((x) => [x.title, x.offer?.price]); await c.put(km, rep(200, { ean, vus }, ean ? 604800 : 86400));
    }
    if (!ean) return fin(rep(200, { prix: null, raison: "introuvable", vus }, 3600));
    const o = await bol(env, `/products/${ean}/offers/best?country-code=BE&include-seller=true`, url.origin);
    if (o?.seller?.name && !/^bol(\.com)?$/i.test(o.seller.name.trim())) return fin(rep(200, { prix: null, raison: "vendeur", vendeur: o.seller.name }, 300));
    if (!o || !(o.price > 0) || (o.condition && o.condition !== "NEW") || o.isPreOrder || (o.seller?.name && !/^bol(\.com)?$/i.test(o.seller.name.trim()))) return fin(rep(200, { prix: null }, 300));
    // Lien de confiance uniquement : une adresse bol.com, sinon la page produit est ignorée.
    let u; try { u = new URL(o.url); } catch { return fin(rep(200, { prix: null }, 300)); }
    if (u.protocol !== "https:" || !/(^|\.)bol\.com$/.test(u.hostname)) return fin(rep(200, { prix: null }, 300));
    return fin(rep(200, { prix: o.price, url: u.hostname === "partner.bol.com" ? u.href : lien(u.href) }, 300));
  } catch (e) { console.error("bol", String(e)); return rep(503, { erreur: "indisponible" }); }
}
