// Prix bol en direct pour une fiche : /api/bol?fiche=<slug>. Muet (204) tant que BOL_CLIENT_ID et BOL_CLIENT_SECRET manquent.
// Photos en grand : /api/bol?media=<ean>,… (voir medias).
// Titres néerlandais de produits : /api/bol?noms=<ean>,… (voir noms).
// Produits d'une catégorie bol d'un rayon : /api/bol?rayon=<rayon>&cat=<catégorie bol>&page=<n> (config/bol.mjs), lu par scripts/bol.mjs.
// bol demande un prix toujours à jour : la réponse vit 5 minutes. Seule la correspondance produit (EAN) est gardée une semaine.
import { sameBol, recherches } from "../../scripts/match-bol.mjs";
import { RAYONS_BOL } from "../../config/bol.mjs";
import { PRIORITAIRES } from "../../config/bol-prioritaires.mjs";
import { JOYBUY } from "../../config/bol-joybuy.mjs";
const API = "https://api.bol.com/marketing/catalog/v1", SITE = "1565503";
const H = { "Content-Type": "application/json; charset=utf-8", "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex" };
const rep = (status, body, age = 0) => new Response(body ? JSON.stringify(body) : null, { status, headers: { ...H, "Cache-Control": age ? `public, max-age=${age}` : "no-store" } });
const lien = (u) => `https://partner.bol.com/click/click?p=2&t=url&s=${SITE}&f=TXL&url=${encodeURIComponent(u)}&name=fiche`;
// Les fiches sont rangées en 64 paquets (même calcul dans src/app/api/fiches).
export const paquet = (s) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h % 64; };
// Arrêt sans appeler bol. Code renvoyé dans { erreur } : limite (notre plafond), bol429 (pause demandée par bol), auth (jeton refusé).
class Arret extends Error {}
const arret = (code) => new Arret(code);
// Pause après un 429 et jeton refusé : partagés par le KV DEMANDES (clés bol:pause et bol:jeton-ko, valeur = fin en ms), gardés aussi en mémoire.
let pauseFin = 0, koFin = 0;
async function garde(env) {
  const now = Date.now(), kv = env.DEMANDES;
  if (koFin > now) throw arret("auth"); if (pauseFin > now) throw arret("bol429"); if (!kv) return;
  const [ko, p] = await Promise.all([kv.get("bol:jeton-ko"), kv.get("bol:pause")]).catch((e) => { console.error("bol kv", String(e)); return []; });
  if (Number(ko) > now) throw arret("auth"); if (Number(p) > now) throw arret("bol429");
}
// Jeton : en mémoire, sinon dans le KV (bol:jeton, partagé entre centres de données), sinon demandé à bol puis rangé.
let jeton = null, prises = null;
export async function token(env, q = {}) {
  if (jeton && jeton.fin > Date.now()) return jeton.t;
  // Un seul appel à la fois : bol bannit les demandes de jeton répétées.
  prises ??= (async () => {
    const kv = env.DEMANDES, k = kv ? await kv.get("bol:jeton", "json").catch(() => null) : null;
    if (k?.t && k.fin > Date.now()) { jeton = k; return k.t; }
    await garde(env); await compter(env, { ...q, visiteur: true });
    const r = await fetch("https://login.bol.com/token?grant_type=client_credentials", { method: "POST", headers: { Authorization: `Basic ${btoa(`${env.BOL_CLIENT_ID}:${env.BOL_CLIENT_SECRET}`)}`, Accept: "application/json", "Content-Length": "0" } });
    let b = null; try { b = await r.json(); } catch { /* page de maintenance */ }
    if (!r.ok || typeof b?.access_token !== "string") {
      // Refusé (ou réponse sans jeton) : plus de demande pendant 15 min, 1 h si les identifiants sont en cause.
      const s = [401, 403, 404].includes(r.status) ? 3600 : 900; console.error("bol jeton", r.status);
      koFin = Date.now() + s * 1000; await kv?.put("bol:jeton-ko", String(koFin), { expirationTtl: s }).catch(() => {});
      throw arret("auth");
    }
    const s = Math.max(90, Number(b.expires_in) || 300); jeton = { t: b.access_token, fin: Date.now() + (s - 30) * 1000 };
    await kv?.put("bol:jeton", JSON.stringify(jeton), { expirationTtl: Math.max(60, s - 60) }).catch(() => console.error("bol jeton : écriture KV impossible"));
    return jeton.t;
  })().finally(() => { prises = null; });
  return prises;
}
// bol coupe l'accès au-delà de 1 200 appels par heure : un seul compteur pour tout le réseau (base D1 CLICS), jetons compris.
// 1 000 appels au plus par heure UTC, dont les 150 derniers gardés aux visiteurs (?fiche=) : les scripts (?media=, ?rayon=, ?fiche=…&lot=1) s’arrêtent à 850.
const PLAFOND = 1000, RESERVE = 150, MAX_HEURE = 500;
let table = null;
async function compter(env, q) {
  const heure = new Date().toISOString().slice(0, 13), db = env.CLICS;
  if (db) try {
    table ??= db.prepare("CREATE TABLE IF NOT EXISTS bol_appels (heure TEXT PRIMARY KEY, n INTEGER NOT NULL)").run();
    await table;
    // Pas d'incrément au-delà du plafond : un appel refusé n'entame pas la réserve des visiteurs.
    const n = await db.prepare("INSERT INTO bol_appels (heure, n) VALUES (?, 1) ON CONFLICT(heure) DO UPDATE SET n = n + 1 WHERE n < ? RETURNING n")
      .bind(heure, q.visiteur ? PLAFOND : PLAFOND - RESERVE).first("n");
    if (n == null) throw arret("limite");
    return;
  } catch (e) { if (e instanceof Arret) throw e; table = null; console.error("bol compteur", String(e)); }
  // Sans base D1 (ou base en panne) : l'ancien compteur, propre à chaque centre de données.
  const k = new Request(`${q.origin}/api/bol-appels/${heure}`), n = Number(await (await caches.default.match(k))?.text()) || 0;
  if (n >= MAX_HEURE) throw arret("limite");
  await caches.default.put(k, new Response(String(n + 1), { headers: { "Cache-Control": "public, max-age=3600" } }));
}
// 429 de bol : pause partagée jusqu'à la fin indiquée (Retry-After ou x-ratelimit-reset, en secondes), entre 1 min et 1 h.
async function pause(env, r) {
  const h = r.headers.get("Retry-After") ?? r.headers.get("x-ratelimit-reset");
  let s = h === null || h === "" ? 300 : Number(h);
  if (Number.isNaN(s)) s = Number.isNaN(Date.parse(h)) ? 300 : (Date.parse(h) - Date.now()) / 1000; // date HTTP
  else if (s > 1e9) s -= Date.now() / 1000; // instant Unix plutôt qu'un délai
  s = Math.min(3600, Math.max(60, Math.ceil(s)));
  pauseFin = Date.now() + s * 1000; await env.DEMANDES?.put("bol:pause", String(pauseFin), { expirationTtl: s }).catch(() => {});
}
// Un appel au catalogue : pause et jeton vérifiés, appel compté.
async function appel(env, path, q, lang) {
  await garde(env);
  const t = await token(env, q); await compter(env, q);
  const r = await fetch(API + path, { headers: { Authorization: `Bearer ${t}`, Accept: "application/json", "Accept-Language": lang } });
  if (!r.ok) console.error("bol", r.status, r.headers.get("x-ratelimit-remaining"));
  // 401 : jeton oublié partout et plus d'appel pendant 15 min (sinon un nouveau jeton par visite si la clé est en cause).
  if (r.status === 401) {
    jeton = null; koFin = Date.now() + 900_000;
    await Promise.resolve().then(() => Promise.all([env.DEMANDES?.delete("bol:jeton"), env.DEMANDES?.put("bol:jeton-ko", String(koFin), { expirationTtl: 900 })])).catch(() => {});
    throw arret("auth");
  }
  if (r.status === 429) { await pause(env, r); throw arret("bol429"); }
  return r;
}
async function bol(env, path, q) {
  for (const lang of ["fr-BE", "nl-BE"]) {
    const r = await appel(env, path, q, lang);
    if (r.status === 406) continue; if (r.status === 404) return null; if (!r.ok) throw new Error(`bol ${r.status}`); return r.json();
  }
  return null;
}
// Même modèle ou rien, et un prix plausible. Trois références au plus, dans l'ordre de bol.
export const choisir = (p, results) => (results ?? []).filter((x) => /^\d{13}$/.test(x.ean ?? "") && x.offer?.price >= p.price * 0.55 && x.offer.price <= p.price * 1.8 && sameBol(p.name, x.title ?? "")).slice(0, 3).map((x) => [x.ean, x.title]);
// Une page de la liste « populaires » d'une catégorie bol, en français et en néerlandais (titre et adresse de chaque langue).
async function liste(env, path, q, lang) {
  const r = await appel(env, path, q, lang);
  if (r.status === 404 || r.status === 406) return null; if (!r.ok) throw new Error(`bol ${r.status}`); return r.json();
}
const sur = (u, re) => { try { const x = new URL(u); return x.protocol === "https:" && re.test(x.hostname) ? x.href : null; } catch { return null; } };
async function rayon(env, url, r) {
  const page = Number(url.searchParams.get("page") ?? "1"), cat = url.searchParams.get("cat") ?? "", terme = url.searchParams.get("q");
  // Recherche d'un modèle prioritaire (config/bol-prioritaires.mjs) : seulement les recherches de la liste, pour ce rayon.
  const prio = terme !== null && (PRIORITAIRES.some((x) => x.rayon === r && x.q === terme) || JOYBUY.some((x) => x.rayon === r && x.q === terme));
  if (!Object.hasOwn(RAYONS_BOL, r) || !(prio || RAYONS_BOL[r].cats.includes(cat)) || !Number.isInteger(page) || page < 1 || page > 10) return rep(400, { erreur: "rayon" });
  const c = caches.default, k = new Request(`${url.origin}/api/bol?rayon=${r}&${prio ? `q=${encodeURIComponent(terme)}` : `cat=${cat}`}&page=${page}`), hit = await c.match(k); if (hit) return hit;
  const q = prio ? `/products/search?country-code=BE&search-term=${encodeURIComponent(terme)}&page=${page}&page-size=50&include-image=true&include-offer=true&include-rating=true`
    : `/products/lists/popular?country-code=BE&category-id=${cat}&page=${page}&page-size=50&include-image=true&include-offer=true&include-rating=true`;
  const s = { origin: url.origin, visiteur: false }, fr = await liste(env, q, s, "fr-BE"); if (!fr) return rep(404, { erreur: "vide" });
  const nl = new Map(((await liste(env, q, s, "nl-BE"))?.results ?? []).map((x) => [x.ean, x]));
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
    const m = await bol(env, `/products/${ean}/media`, { origin: url.origin, visiteur: false });
    const v = (m?.images ?? []).toSorted((a, b) => (a.order ?? 0) - (b.order ?? 0)).map((i) => (i.renditions ?? []).filter((r) => r.width <= 1200 && sur(r.url, /(^|\.)s-bol\.com$/)).sort((a, b) => b.width - a.width)[0]?.url).filter(Boolean).slice(0, 6);
    out[ean] = v; await c.put(k, rep(200, v, 604800));
  }
  return rep(200, out, 86400);
}
// Caractéristiques d'un produit : /api/bol?specs=<ean>,<ean>… (10 au plus), lu par scripts/specs.mjs.
// { ean: { d: description (texte, 1 500 caractères au plus), g: [[groupe, [[nom, valeur]]]] } | null si inconnu de bol }. Gardé 30 jours.
const texte = (x, n) => String(x ?? "").replace(/<br\s*\/?>|<\/p>|<\/li>/gi, "\n").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").trim().slice(0, n);
const valeur = (s) => { const v = Array.isArray(s.values) ? s.values.map((x) => (typeof x === "object" ? x?.value ?? x?.name : x)) : [s.value]; return texte(v.filter((x) => x != null && x !== "").join(", ") + (s.unit && !/[a-z]$/i.test(String(v.at(-1) ?? "")) ? ` ${s.unit}` : ""), 200); };
export const caracteristiques = (b) => ({
  d: texte(b?.description, 1500),
  g: (b?.specificationGroups ?? []).map((g) => [texte(g.title, 80), (g.specifications ?? []).map((s) => [texte(s.name ?? s.key, 80), valeur(s)]).filter(([n, v]) => n && v).slice(0, 40)]).filter(([, l]) => l.length).slice(0, 20),
});
async function specs(env, url, s) {
  const l = [...new Set(s.split(","))].filter((e) => /^\d{13}$/.test(e)).slice(0, 10); if (!l.length) return rep(400, { erreur: "specs" });
  const c = caches.default, out = {};
  for (const ean of l) {
    const k = new Request(`${url.origin}/api/bol-specs/${ean}`), hit = await c.match(k);
    if (hit) { out[ean] = await hit.json(); continue; }
    // Erreur de bol sur un seul produit (autre que limite, pause ou jeton) : ce produit seul est noté sans fiche, un jour, le lot continue.
    let b, age = 2592000;
    try { b = await bol(env, `/products/${ean}?country-code=BE&include-specifications=true`, { origin: url.origin, visiteur: false }); }
    catch (e) { if (e instanceof Arret) throw e; console.error("bol specs", ean, String(e)); b = null; age = 86400; }
    out[ean] = b ? caracteristiques(b) : null; await c.put(k, rep(200, out[ean], age));
  }
  return rep(200, out, 86400);
}
// Titre et adresse néerlandais : /api/bol?noms=<ean>,<ean>… (10 au plus), lu par scripts/noms-bol.mjs. { ean: [titre, adresse] | null si inconnu de bol }. Gardé 30 jours.
async function noms(env, url, s) {
  const l = [...new Set(s.split(","))].filter((e) => /^\d{13}$/.test(e)).slice(0, 10); if (!l.length) return rep(400, { erreur: "noms" });
  const c = caches.default, out = {};
  for (const ean of l) {
    const k = new Request(`${url.origin}/api/bol-noms/${ean}`), hit = await c.match(k);
    if (hit) { out[ean] = await hit.json(); continue; }
    let b, age = 2592000;
    try { b = await liste(env, `/products/${ean}?country-code=BE`, { origin: url.origin, visiteur: false }, "nl-BE"); }
    catch (e) { if (e instanceof Arret) throw e; console.error("bol noms", ean, String(e)); b = null; age = 86400; }
    out[ean] = b?.title ? [texte(b.title, 400), sur(b.url, /(^|\.)bol\.com$/)] : null; await c.put(k, rep(200, out[ean], age));
  }
  return rep(200, out, 86400);
}
// 503 : limite, bol429, auth ou indisponible (autre panne de bol). Pour une fiche bloquée, gardé 5 min par le navigateur.
const echec = (e, fiche) => { const c = e instanceof Arret ? e.message : "indisponible"; return rep(503, { erreur: c }, fiche && c !== "indisponible" ? 300 : 0); };
export async function onRequestGet({ request, env }) {
  if (!env.BOL_CLIENT_ID || !env.BOL_CLIENT_SECRET) return rep(204);
  const url = new URL(request.url), r = url.searchParams.get("rayon");
  const md = url.searchParams.get("media"), sp = url.searchParams.get("specs"), nm = url.searchParams.get("noms");
  if (nm !== null) { try { return await noms(env, url, nm); } catch (e) { console.error("bol noms", String(e)); return echec(e); } }
  if (sp !== null) { try { return await specs(env, url, sp); } catch (e) { console.error("bol specs", String(e)); return echec(e); } }
  if (md !== null) { try { return await medias(env, url, md); } catch (e) { console.error("bol media", String(e)); return echec(e); } }
  if (r !== null) { try { return await rayon(env, url, r); } catch (e) { console.error("bol rayon", String(e)); return echec(e); } }
  const slug = url.searchParams.get("fiche") ?? "";
  if (!/^[a-z0-9-]{3,160}$/.test(slug)) return rep(400, { erreur: "fiche" });
  try {
    const c = caches.default, kr = new Request(`${url.origin}/api/bol?fiche=${slug}`), hit = await c.match(kr); if (hit) return hit;
    const fin = async (r) => { await c.put(kr, r.clone()); return r; };
    const q = { origin: url.origin, visiteur: url.searchParams.get("lot") === null }, km = new Request(`${url.origin}/api/bol-ean4/${slug}`), known = await c.match(km); let l = known ? (await known.json()).l : null;
    if (!l) {
      const f = (await (await env.ASSETS.fetch(new URL(`/api/fiches/${paquet(slug)}.json`, url))).json()); if (!Object.hasOwn(f, slug)) return rep(404, { erreur: "inconnu" });
      const [name, price, gtin] = f[slug], p = { name, price };
      // Code-barres connu : le bon produit sans recherche.
      l = /^\d{13}$/.test(gtin ?? "") ? [[gtin, name]] : [];
      if (!l.length) for (const t of recherches(p.name)) { const s = await bol(env, `/products/search?country-code=BE&page-size=50&include-offer=true&search-term=${encodeURIComponent(t)}`, q); l = choisir(p, s?.results); if (l.length) break; }
      await c.put(km, rep(200, { l }, l.length ? 604800 : 86400));
    }
    if (!l.length) return fin(rep(200, { prix: null, raison: "introuvable" }, 3600));
    let autre = null;
    for (const [ean, titre] of l) {
      const o = await bol(env, `/products/${ean}/offers/best?country-code=BE&include-seller=true`, q);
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
  } catch (e) { console.error("bol", String(e)); return echec(e, true); }
}
