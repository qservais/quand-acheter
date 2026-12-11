// Prix bol en direct pour une fiche : /api/bol?fiche=<slug>. Muet (204) tant que BOL_CLIENT_ID et BOL_CLIENT_SECRET manquent.
// Photos en grand : /api/bol?media=<ean>,… (voir medias).
// Produits d'une catégorie bol d'un rayon : /api/bol?rayon=<rayon>&cat=<catégorie bol>&page=<n> (config/bol.mjs), lu par scripts/bol.mjs.
// bol demande un prix toujours à jour : la réponse vit 5 minutes. Seule la correspondance produit (EAN) est gardée une semaine.
import { sameBol, recherches } from "../../scripts/match-bol.mjs";
import { RAYONS_BOL } from "../../config/bol.mjs";
import { PRIORITAIRES } from "../../config/bol-prioritaires.mjs";
const API = "https://api.bol.com/marketing/catalog/v1", SITE = "1565503";
const H = { "Content-Type": "application/json; charset=utf-8", "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex" };
const rep = (status, body, age = 0) => new Response(body ? JSON.stringify(body) : null, { status, headers: { ...H, "Cache-Control": age ? `public, max-age=${age}` : "no-store" } });
const lien = (u) => `https://partner.bol.com/click/click?p=2&t=url&s=${SITE}&f=TXL&url=${encodeURIComponent(u)}&name=fiche`;
// Les fiches sont rangées en 64 paquets (même calcul dans src/app/api/fiches).
export const paquet = (s) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h % 64; };
let jeton = null, prises = null;
export async function token(env) {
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
// Même modèle ou rien, et un prix plausible. Trois références au plus, dans l'ordre de bol.
export const choisir = (p, results) => (results ?? []).filter((x) => /^\d{13}$/.test(x.ean ?? "") && x.offer?.price >= p.price * 0.55 && x.offer.price <= p.price * 1.8 && sameBol(p.name, x.title ?? "")).slice(0, 3).map((x) => [x.ean, x.title]);
// Une page de la liste « populaires » d'une catégorie bol, en français et en néerlandais (titre et adresse de chaque langue).
async function liste(env, path, origin, lang) {
  await compter(origin);
  const r = await fetch(API + path, { headers: { Authorization: `Bearer ${await token(env)}`, Accept: "application/json", "Accept-Language": lang } });
  if (r.status === 404 || r.status === 406) return null; if (!r.ok) throw new Error(`bol ${r.status}`); return r.json();
}
const sur = (u, re) => { try { const x = new URL(u); return x.protocol === "https:" && re.test(x.hostname) ? x.href : null; } catch { return null; } };
async function rayon(env, url, r) {
  const page = Number(url.searchParams.get("page") ?? "1"), cat = url.searchParams.get("cat") ?? "", terme = url.searchParams.get("q");
  // Recherche d'un modèle prioritaire (config/bol-prioritaires.mjs) : seulement les recherches de la liste, pour ce rayon.
  const prio = terme !== null && PRIORITAIRES.some((x) => x.rayon === r && x.q === terme);
  if (!Object.hasOwn(RAYONS_BOL, r) || !(prio || RAYONS_BOL[r].cats.includes(cat)) || !Number.isInteger(page) || page < 1 || page > 10) return rep(400, { erreur: "rayon" });
  const c = caches.default, k = new Request(`${url.origin}/api/bol?rayon=${r}&${prio ? `q=${encodeURIComponent(terme)}` : `cat=${cat}`}&page=${page}`), hit = await c.match(k); if (hit) return hit;
  const q = prio ? `/products/search?country-code=BE&search-term=${encodeURIComponent(terme)}&page=${page}&page-size=50&include-image=true&include-offer=true&include-rating=true`
    : `/products/lists/popular?country-code=BE&category-id=${cat}&page=${page}&page-size=50&include-image=true&include-offer=true&include-rating=true`;
  const fr = await liste(env, q, url.origin, "fr-BE"); if (!fr) return rep(404, { erreur: "vide" });
  const nl = new Map(((await liste(env, q, url.origin, "nl-BE"))?.results ?? []).map((x) => [x.ean, x]));
  const l = (fr.results ?? []).flatMap((x) => {
    const u = sur(x.url, /(^|\.)bol\.com$/), image = sur(x.image?.url, /(^|\.)s-bol\.com$/), n = nl.get(x.ean);
    if (!/^\d{13}$/.test(x.ean ?? "") || !(x.offer?.price > 0) || x.offer.price > 1e5 || !u || !image || !x.title) return [];
    return [{ ean: x.ean, titre: String(x.title).slice(0, 400), prix: x.offer.price, url: u, image, note: x.rating ?? null, titreNl: n?.title ? String(n.title).slice(0, 400) : null, urlNl: sur(n?.url, /(^|\.)bol\.com$/) }];
  });
  const b = rep(200, { page, pages: Math.min(fr.totalPages ?? 1, 10), l }, 21600); await c.put(k, b.clone()); return b;
}
// Photos en grand d'un produit : /api/bol?media=<ean>,<ean>… (10 au plus), lu par scripts/photos.mjs.
// Pour chaque photo, dans l'ordre de bol, la plus grande taille jusqu'à 1 200 px ; 6 photos au plus. Gardé une semaine.
async function medias(env, url, s) {
  const l = [...new Set(s.split(","))].filter((e) => /^\d{13}$/.test(e)).slice(0, 10); if (!l.length) return rep(400, { erreur: "media" });
  const c = caches.default, out = {};
  for (const ean of l) {
    const k = new Request(`${url.origin}/api/bol-media/${ean}`), hit = await c.match(k);
    if (hit) { out[ean] = await hit.json(); continue; }
    const m = await bol(env, `/products/${ean}/media`, url.origin);
    const v = (m?.images ?? []).toSorted((a, b) => (a.order ?? 0) - (b.order ?? 0)).map((i) => (i.renditions ?? []).filter((r) => r.width <= 1200 && sur(r.url, /(^|\.)s-bol\.com$/)).sort((a, b) => b.width - a.width)[0]?.url).filter(Boolean).slice(0, 6);
    out[ean] = v; await c.put(k, rep(200, v, 604800));
  }
  return rep(200, out, 86400);
}
export async function onRequestGet({ request, env }) {
  if (!env.BOL_CLIENT_ID || !env.BOL_CLIENT_SECRET) return rep(204);
  const url = new URL(request.url), r = url.searchParams.get("rayon");
  const md = url.searchParams.get("media");
  if (md !== null) { try { return await medias(env, url, md); } catch (e) { console.error("bol media", String(e)); return rep(503, { erreur: String(e).includes("limite") ? "limite" : "indisponible" }); } }
  if (r !== null) { try { return await rayon(env, url, r); } catch (e) { console.error("bol rayon", String(e)); return rep(503, { erreur: String(e).includes("limite") ? "limite" : "indisponible" }); } }
  const slug = url.searchParams.get("fiche") ?? "";
  if (!/^[a-z0-9-]{3,160}$/.test(slug)) return rep(400, { erreur: "fiche" });
  try {
    const c = caches.default, kr = new Request(`${url.origin}/api/bol?fiche=${slug}`), hit = await c.match(kr); if (hit) return hit;
    const fin = async (r) => { await c.put(kr, r.clone()); return r; };
    const km = new Request(`${url.origin}/api/bol-ean4/${slug}`), known = await c.match(km); let l = known ? (await known.json()).l : null;
    if (!l) {
      const f = (await (await env.ASSETS.fetch(new URL(`/api/fiches/${paquet(slug)}.json`, url))).json()); if (!Object.hasOwn(f, slug)) return rep(404, { erreur: "inconnu" });
      const [name, price, gtin] = f[slug], p = { name, price };
      // Code-barres connu : le bon produit sans recherche.
      l = /^\d{13}$/.test(gtin ?? "") ? [[gtin, name]] : [];
      if (!l.length) for (const q of recherches(p.name)) { const s = await bol(env, `/products/search?country-code=BE&page-size=50&include-offer=true&search-term=${encodeURIComponent(q)}`, url.origin); l = choisir(p, s?.results); if (l.length) break; }
      await c.put(km, rep(200, { l }, l.length ? 604800 : 86400));
    }
    if (!l.length) return fin(rep(200, { prix: null, raison: "introuvable" }, 3600));
    let autre = null;
    for (const [ean, titre] of l) {
      const o = await bol(env, `/products/${ean}/offers/best?country-code=BE&include-seller=true`, url.origin);
      if (!o || !(o.price > 0) || o.price > 1e5 || (o.condition && o.condition !== "NEW") || o.isPreOrder) continue;
      // bol d'abord ; à défaut un vendeur tiers, toujours nommé.
      const v = (o.seller?.name ?? "").trim(), tiers = v && !/^bol(\.com)?$/i.test(v);
      // Lien de confiance uniquement : une adresse bol.com, sinon l'offre est ignorée.
      let u; try { u = new URL(o.url); } catch { continue; }
      if (u.protocol !== "https:" || !/(^|\.)bol\.com$/.test(u.hostname)) continue;
      const r = { prix: o.price, url: u.hostname === "partner.bol.com" ? u.href : lien(u.href), ean, titre };
      if (!tiers) return fin(rep(200, r, 300));
      if (!autre || r.prix < autre.prix) autre = { ...r, vendeur: v.slice(0, 40) };
    }
    if (autre) return fin(rep(200, autre, 300));
    return fin(rep(200, { prix: null, raison: "indisponible" }, 300));
  } catch (e) { console.error("bol", String(e)); return rep(503, { erreur: "indisponible" }); }
}
