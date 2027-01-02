// Prix des autres marchands pour les produits suivis. Même règles que le relevé : robots.txt, 1 requête / 1,5 s par site.
import fs from "node:fs/promises";
import path from "node:path";
import zlib from "node:zlib";
import { SELLERS } from "../config/sellers.mjs";
import { SEULS_FR } from "../config/merchants.mjs"; // fiches France seulement : jamais comparées aux vendeurs suivis (relevés en Belgique)
import { same, toks, codes } from "./match.mjs";
import { ecrire, lire } from "./fichiers.mjs";
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), DATA = path.join(ROOT, "data");
const UA = "QuandAcheterBot/1.0 (+https://quandacheter.com/robot; suivi d'historique de prix)";
const DELAY = Number(process.env.DELAY_MS || 1500), MAX = Number(process.env.OFFER_MINUTES || 40), started = Date.now(), today = new Date().toISOString().slice(0, 10);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), json = async (f, d) => { try { return JSON.parse(await fs.readFile(f, "utf8")); } catch { return d; } };
// Pourquoi la dernière lecture d'un site a échoué : réponse du site, ou erreur réseau (UND_ERR_CONNECT_TIMEOUT : il ne répond pas du tout).
const motifs = new Map(); export const motif = (origin) => motifs.get(origin) ?? "";
async function get(u) {
  const o = new URL(u).origin; motifs.delete(o);
  for (let i = 0; i < 2; i++) { try { const r = await fetch(u, { headers: { "User-Agent": UA, "Accept-Language": "fr-BE,fr;q=0.9" }, signal: AbortSignal.timeout(25000) });
    if (r.ok) { motifs.delete(o); let b = Buffer.from(await r.arrayBuffer()); if (b[0] === 0x1f && b[1] === 0x8b) b = zlib.gunzipSync(b); return b.toString("utf8"); }
    motifs.set(o, `réponse ${r.status}`);
    if ([401, 403, 429].includes(r.status)) return { blocked: r.status }; if (r.status === 404 || r.status === 410) return { gone: r.status }; } catch (e) { motifs.set(o, e.cause?.code ?? e.name); } await sleep(4000); }
  return null; // panne : délai dépassé, erreur 500, réseau
}
// Offres sans prix valide aujourd'hui alors que toutes leurs pages ont répondu (produit retiré, page supprimée) : retirées.
// Sauf si le vendeur n'a plus donné un seul prix : c'est le format de ses pages qui a changé, on garde tout (une offre non revue quitte le site après 8 jours).
export const retraits = (perdues, lues) => perdues.length >= 5 && !lues ? [] : perdues;
const flat = (t) => t.normalize("NFD").replace(/[^a-z0-9]/gi, "").toLowerCase();
const locs = (x) => [...x.matchAll(/<loc>\s*(?:<!\[CDATA\[)?\s*([^<\]\s]+)/g)].map((m) => m[1].replace(/&amp;/g, "&"));
export async function rules(origin) {
  const t = await get(origin + "/robots.txt"); if (typeof t === "string" && /<html/i.test(t)) motifs.set(origin, "page HTML reçue"); if (typeof t !== "string" || motifs.has(origin)) return null;
  const out = []; let on = false, agents = false;
  for (const raw of t.split("\n")) { const l = raw.replace(/#.*/, "").trim(), i = l.indexOf(":"); if (i < 0) continue; const k = l.slice(0, i).trim().toLowerCase(), v = l.slice(i + 1).trim();
    if (k === "user-agent") { const me = v === "*" || /quandacheter/i.test(v); on = agents ? on || me : me; agents = true; continue; } agents = false; if (on && k === "disallow" && v) out.push(new RegExp("^" + v.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\\\$$/, "$"))); }
  return (u) => { const x = new URL(u); return !out.some((r) => r.test(x.pathname + x.search)); };
}
export function product(html) {
  for (const m of html.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/g)) { let d; try { d = JSON.parse(m[1].trim().replace(/,(\s*[}\]])/g, "$1")); } catch { continue; }
    const all = [].concat(d["@graph"] || d).flatMap((x) => x?.object ? [x.object, x] : [x]);
    for (const x of all) { if (!x || !/Product/.test(String(x["@type"]))) continue; const vs = [].concat(x.hasVariant || []); let o = [].concat(x.offers || vs[0]?.offers || [])[0]; if (!o) continue;
      const price = Number(String(o.price ?? o.lowPrice ?? [].concat(o.priceSpecification || [])[0]?.price ?? "").replace(",", ".")); if (!(price > 0) || (o.priceCurrency && o.priceCurrency !== "EUR")) continue;
      const seller = typeof o.seller === "string" ? o.seller : o.seller?.name;
      return { name: String(x.name || ""), mpn: String(x.mpn || vs[0]?.mpn || ""), gtin: String(x.gtin13 || x.gtin || vs[0]?.gtin13 || ""), price, stock: !/OutOfStock|SoldOut|Discontinued/i.test(o.availability || ""), seller: seller || "", used: /Used|Refurb/i.test(o.itemCondition || "") }; } }
  return null;
}
async function main() {
  const P = []; for (const f of await fs.readdir(path.join(DATA, "products"))) { const r = await json(path.join(DATA, "products", f)); if (r?.history?.length && !SEULS_FR.has(r.merchant)) P.push({ id: r.id, name: r.name.replace(/\s+/g, " "), brand: (r.brand || "").toLowerCase(), price: r.history.at(-1).p }); }
  const file = path.join(DATA, "offers.json"), db = await lire(file, { seen: {}, map: {}, offers: {} });
  for (const k of Object.keys(db.map)) if (!SELLERS.some((s) => s.id === k)) { delete db.map[k]; delete db.seen[k]; for (const o of Object.values(db.offers)) delete o[k]; }
  // Index par marque pour éviter de comparer chaque adresse à chaque produit.
  const by = {}; for (const p of P) for (const k of new Set([toks(p.name)[0], toks(p.brand)[0]].filter(Boolean))) (by[k] ||= []).push(p);
  for (const s of SELLERS) {
    const ok = await rules(s.origin); if (!ok) { console.log(`[${s.id}] robots.txt illisible (${motif(s.origin)}), ignoré.`); continue; }
    const map = (db.map[s.id] ||= {}), age = (Date.now() - Date.parse(db.seen[s.id] ?? 0)) / 864e5;
    if (age >= 6.5 || process.env.DISCOVER === "1") {
      const idx = await get(s.sitemap); await sleep(500); if (typeof idx !== "string") { console.log(`[${s.id}] plan du site refusé :`, idx?.blocked ?? "illisible"); continue; }
      let urls = [], subs = s.sub ? locs(idx).filter((u) => s.sub.test(u)) : null;
      if (subs) for (const u of subs) { const x = await get(u); await sleep(700); if (typeof x === "string") urls.push(...locs(x)); } else urls = locs(idx);
      urls = [...new Set(urls)].filter((u) => s.product.test(u) && !/\.xml/.test(u) && ok(u)); const cand = {};
      for (const u of urls) { let sl; try { sl = decodeURIComponent(s.slug(u)); } catch { continue; } const t = toks(sl), pool = new Set(t.slice(0, 3).flatMap((w) => by[w] ?? [])); for (const p of pool) if (same(p.name, sl)) (cand[p.id] ||= []).push(u); }
      for (const [id, us] of Object.entries(cand)) { const g = /\b5G\b/.test(P.find((x) => x.id === id).name) && us.some((u) => /-5g/i.test(u)) ? us.filter((u) => /-5g/i.test(u)) : us; if (g.length <= 4) map[id] = g; }
      db.seen[s.id] = new Date().toISOString(); console.log(`[${s.id}] ${urls.length} fiches, ${Object.keys(cand).length} produits correspondants`);
    }
    let n = 0, kept = 0, blocked = 0, pannes = 0; const perdues = [];
    for (const [id, us] of Object.entries(map)) { const p = P.find((x) => x.id === id); if (!p) { delete map[id]; continue; }
      if ((Date.now() - started) / 60000 > MAX || blocked >= 3) break; const list = (db.offers[id] ||= {}); if (list[s.id]?.d === today) continue; let best = null, panne = false;
      for (const u of us) { const h = await get(u); await sleep(DELAY); n++; if (h?.blocked) { blocked++; break; } blocked = 0; if (h === null) panne = true; const x = typeof h === "string" && product(h); if (!x || x.used) continue;
        if (!(same(p.name, `${x.name} ${x.mpn}`) || same(p.name, `${decodeURIComponent(s.slug(u))} ${x.mpn}`)) || x.price < p.price * 0.55 || x.price > p.price * 1.8) continue;
        if (x.seller && !flat(x.seller).includes(flat(s.name))) continue; // vendeurs tiers écartés
        if (!best || (x.stock && !best.s) || (x.stock === !!best.s && x.price < best.p)) best = { u, p: x.price, s: !x.stock ? 0 : s.store ? 2 : 1, d: today }; }
      if (best) { const h = list[s.id]?.h ?? []; best.h = h.length && h.at(-1)[1] === best.p ? h : [...h, [today, best.p]].slice(-120); list[s.id] = best; kept++; }
      // Une page en panne (délai dépassé, erreur 500) n'efface plus l'offre : elle est relue demain.
      else if (panne) pannes++; else if (!blocked && list[s.id]) perdues.push(id); }
    const ote = retraits(perdues, kept); for (const id of ote) delete db.offers[id][s.id];
    if (perdues.length && !ote.length) console.log(`::warning::[${s.id}] ${perdues.length} offres sans prix et aucune lue : format des pages changé ? Offres gardées.`);
    console.log(`[${s.id}] ${n} pages lues, ${kept} offres, ${ote.length} retirées${pannes ? `, ${pannes} produits aux pages en panne (offres gardées)` : ""}${blocked >= 3 ? ", accès refusé" : ""}`);
    await ecrire(file, JSON.stringify(db));
  }
}
if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) main().catch((e) => { console.error(e); process.exit(1); });
