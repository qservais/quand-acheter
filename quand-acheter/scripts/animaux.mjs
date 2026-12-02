// Rayons animaux : Zooplus (pages de rayon, JSON-LD) et Maxi Zoo (fiches). robots.txt vérifié, robot identifié, une lecture par jour.
import path from "node:path";
import { ZOO, ZOO_NL, MAXI } from "../config/animaux.mjs";
import { extractProduct, robots } from "./collect.mjs";
import { UA, ouvrir, sleep, today } from "./garder.mjs";
const started = Date.now(), MAX = Number(process.env.ANIMAUX_MINUTES || 30), DELAY = Number(process.env.DELAY_MS || 2000);
// ANIMAUX=nl : seulement zooplus.nl (premier relevé), sans toucher aux offres comparées.
const SEUL_NL = process.env.ANIMAUX === "nl";
let refus = 0;
async function page(u, langue = "fr-BE,fr;q=0.9") { for (let i = 0; i < 2; i++) { try { const r = await fetch(u, { headers: { "User-Agent": UA, "Accept-Language": langue }, signal: AbortSignal.timeout(30000) }); if ([401, 403, 429].includes(r.status)) { refus++; return null; } if (r.ok) { refus = 0; return await r.text(); } if (r.status === 404 || r.status === 410) return null; } catch {} await sleep(4000); } return null; }
const ent = (t) => t.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#0?39;|&#x27;/g, "'").replace(/\s+/g, " ").trim();
// Nom court : sans « pour chat », sans poids approximatif, sans le nom répété à la fin.
export function nomZoo(t) {
  let n = t.replace(/ \(env(?:\.|iron)[^)]*\)/, "").replace(/,? pour (?:(?:petit |grand )?(?:chat|chien|chiot|chaton)s?(?: et | ou |, )?)+(?![a-zà-ÿ])/gi, " ").replace(/ et (?:petit )?(?:chat|chien)s?(?![a-zà-ÿ])/gi, "").replace(/\bcouleur (?=\S+$)/i, "").replace(/(\b\d+ x \d+ L\b)(.*)\1/i, "$2$1").replace(/\s+/g, " ").trim();
  const w = n.split(" "); for (let k = Math.floor(w.length / 2); k >= 2; k--) { const fin = w.slice(-k).join(" ").toLowerCase(), avant = w.slice(0, -k).join(" ").toLowerCase().replace(/ 1$/, ""); if (avant.endsWith(fin)) return w.slice(0, -k).join(" ").replace(/ 1$/, ""); }
  return n;
}
// Nom néerlandais : sans le nom du produit répété en fin (« … Nestor XXL Mocca / Wit - Savic Kattenbak Nestor XXL »).
export function nomZooNl(t) {
  let w = t.replace(/\s+/g, " ").trim().split(" "); const bas = (l) => l.join(" ").toLowerCase().replace(/[-–]\s*$/, "").trim();
  for (let fini = false; !fini;) { fini = true; const d = w.findLastIndex((x) => x === "-" || x === "–");
    if (d > 1) { const tete = new Set(w.slice(0, d).map((x) => x.toLowerCase())), fin = w.slice(d + 1); if (fin.length >= 2 && fin.filter((x) => !tete.has(x.toLowerCase())).length <= (fin.length >= 3 ? 1 : 0)) { w = w.slice(0, d); fini = false; continue; } }
    for (let k = Math.floor(w.length / 2); k >= 2; k--) { const fin = bas(w.slice(-k)); if (bas(w.slice(-2 * k, -k)) === fin || (k >= 3 && bas(w.slice(0, k)) === fin)) { w = w.slice(0, -k); fini = false; break; } if (2 * k < w.length && bas(w.slice(0, k)) === bas(w.slice(k, 2 * k))) { w = w.slice(k); fini = false; break; } } }
  return w.join(" ").replace(/\s*[-–]$/, "");
}
// Page de rayon Zooplus : le nom complet (avec le conditionnement) est dans la carte, le prix et l'EAN dans le JSON-LD.
// nl : zooplus.nl (adresses de fiche sous le rayon, identifiants « zooplusnl- »).
export function zoo(html, nl = false) {
  const noms = new Map([...html.matchAll(/data-zta="product-info" href="\/shop\/[^"]*activeVariant=([\d.]+)" title="([^"]+)"/g)].map((m) => [m[1], ent(m[2])])), out = [], adresse = nl ? /^https:\/\/www\.zooplus\.nl\/shop\// : /^https:\/\/www\.zooplus\.be\/shop\/p\//;
  for (const m of html.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/g)) { let d; try { d = JSON.parse(m[1]); } catch { continue; }
    for (const x of d["@graph"] ?? []) { const o = x.offers, n = noms.get(x.sku); if (x["@type"] !== "Product" || !n || !(Number(o?.price) > 0) || o.priceCurrency !== "EUR" || !adresse.test(o.url ?? "")) continue;
      // Un bon à cocher (« j'obtiens −15 % ») n'est pas le prix affiché à tous : on garde le prix sans le bon.
      const coupon = html.includes(`data-discount-shopidentifier-variant-id="${x.sku}"`), barre = [].concat(o.priceSpecification ?? []).find((s) => /Strikethrough/.test(s.priceType ?? ""));
      out.push({ id: `${nl ? "zooplusnl" : "zooplus"}-${x.sku.replace(".", "-")}`, name: nl ? nomZooNl(n) : nomZoo(n), brand: (typeof x.brand === "string" ? x.brand : x.brand?.name ?? "").replace(/^[a-z]/, (c) => c.toUpperCase()) || null, gtin: /^\d{13}$/.test(x.gtin13 ?? "") ? x.gtin13 : null, image: /^https:\/\/media\.zooplus\.com\//.test(x.image ?? "") ? x.image.replace(/(\/bilder\/\d\/)\d+\//, "$1400/") : null, url: o.url, price: Number(coupon && barre ? barre.price : o.price), inStock: !/OutOfStock|SoldOut|Discontinued/i.test(o.availability ?? "OutOfStock") }); } }
  return out;
}
async function main() {
  const { P, garder, fermer, n } = await ouvrir(["zooplus", "zooplusnl", "maxizoo"]); let pages = 0;
  const reste = () => (Date.now() - started) / 60000 < MAX && refus < 3;
  const okZ = !SEUL_NL && await robots("https://www.zooplus.be");
  if (okZ) for (const { chemin, cat, n: max, non, min } of ZOO) for (let k = 1; k <= max && reste(); k++) {
    const u = `https://www.zooplus.be/shop/${chemin}${k > 1 ? `?p=${k}` : ""}`; if (!okZ(u)) break;
    const h = await page(u); await sleep(DELAY); if (!h) break; pages++; const l = zoo(h);
    for (const x of l) if (x.price >= min && !non.test(x.name)) await garder(x, "zooplus", cat);
    if (l.length < 40) break;
  }
  // zooplus.nl (site néerlandais seulement), mêmes règles de lecture.
  refus = 0; const okN = await robots("https://www.zooplus.nl"); let pagesNl = 0;
  if (okN) for (const { chemin, cat, n: max, oui, non, min } of ZOO_NL) for (let k = 1; k <= max && reste(); k++) {
    const u = `https://www.zooplus.nl/shop/${chemin}${k > 1 ? `?p=${k}` : ""}`; if (!okN(u)) break;
    const h = await page(u, "nl-BE,nl;q=0.9"); await sleep(DELAY); if (!h) break; pagesNl++; const l = zoo(h, true);
    for (const x of l) if (x.price >= min && !non.test(x.name) && (!oui || oui.test(x.name))) await garder(x, "zooplusnl", cat);
    if (l.length < 40) break;
  }
  console.log(`[zooplus.nl] ${pagesNl} pages lues`);
  refus = 0; const okM = !SEUL_NL && await robots("https://www.maxizoo.be");
  if (okM && reste()) {
    const xml = await page("https://www.maxizoo.be/sitemap-product-fr.xml"), urls = [...(xml ?? "").matchAll(/<loc>\s*([^<\s]+)/g)].map((m) => m[1]).filter(okM); let vus = 0;
    for (const { re, cat, non, n: max } of MAXI) for (const u of urls.filter((u) => re.test(u) && !non.test(u)).slice(0, max)) {
      if (!reste()) break; const id = `maxizoo-${u.match(/-(\d{5,})\/$/)?.[1]}`; if (P.get(id)?.history.at(-1)?.d === today) continue;
      const h = await page(u); await sleep(DELAY); vus++; const p = h && extractProduct(h); if (!p || p.currency !== "EUR" || !(p.price > 0)) continue;
      const image = /^https:\/\/media\.os\.fressnapf\.com\//.test(p.image ?? "") ? p.image : null;
      await garder({ id, name: p.name, brand: p.brand, gtin: /^\d{13}$/.test(p.gtin ?? "") ? p.gtin : null, image, url: u, price: p.price, inStock: p.inStock }, "maxizoo", cat);
    }
    console.log(`[maxizoo] ${vus} fiches lues`);
  }
  if (!SEUL_NL) await fermer();
  console.log(`[animaux] ${pages} pages Zooplus, ${n.suivis} relevés dont ${n.neufs} nouveaux, ${n.compares} comparés${refus >= 3 ? ", accès refusé" : ""}`);
}
if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) main().catch((e) => { console.error(e); process.exit(1); });
