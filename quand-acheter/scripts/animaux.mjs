// Rayons animaux : Zooplus (pages de rayon, JSON-LD) et Maxi Zoo (fiches). robots.txt vérifié, robot identifié, une lecture par jour.
import fs from "node:fs/promises";
import path from "node:path";
import { ZOO, MAXI } from "../config/animaux.mjs";
import { extractProduct, noter, robots, slugify } from "./collect.mjs";
const DATA = path.join(path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), "data"), DIR = path.join(DATA, "products");
const UA = "QuandAcheterBot/1.0 (+https://quandacheter.com/robot; suivi d'historique de prix)", today = new Date().toISOString().slice(0, 10), started = Date.now();
const MAX = Number(process.env.ANIMAUX_MINUTES || 25), DELAY = Number(process.env.DELAY_MS || 2000), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const json = async (f, d) => { try { return JSON.parse(await fs.readFile(f, "utf8")); } catch { return d; } };
let refus = 0;
async function page(u) { for (let i = 0; i < 2; i++) { try { const r = await fetch(u, { headers: { "User-Agent": UA, "Accept-Language": "fr-BE,fr;q=0.9" }, signal: AbortSignal.timeout(30000) }); if ([401, 403, 429].includes(r.status)) { refus++; return null; } if (r.ok) { refus = 0; return await r.text(); } if (r.status === 404 || r.status === 410) return null; } catch {} await sleep(4000); } return null; }
const ent = (t) => t.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;|&#x27;/g, "'").replace(/\s+/g, " ").trim();
// Nom court : sans « pour chat », sans poids approximatif, sans le nom répété à la fin.
export function nomZoo(t) {
  let n = t.replace(/ \(env(?:\.|iron)[^)]*\)/, "").replace(/,? pour (?:(?:petit |grand )?(?:chat|chien|chiot|chaton)s?(?: et | ou |, )?)+(?![a-zà-ÿ])/gi, " ").replace(/ et (?:petit )?(?:chat|chien)s?(?![a-zà-ÿ])/gi, "").replace(/\bcouleur (?=\S+$)/i, "").replace(/(\b\d+ x \d+ L\b)(.*)\1/i, "$2$1").replace(/\s+/g, " ").trim();
  const w = n.split(" "); for (let k = Math.floor(w.length / 2); k >= 2; k--) { const fin = w.slice(-k).join(" ").toLowerCase(), avant = w.slice(0, -k).join(" ").toLowerCase().replace(/ 1$/, ""); if (avant.endsWith(fin)) return w.slice(0, -k).join(" ").replace(/ 1$/, ""); }
  return n;
}
// Page de rayon Zooplus : le nom complet (avec le conditionnement) est dans la carte, le prix et l'EAN dans le JSON-LD.
export function zoo(html) {
  const noms = new Map([...html.matchAll(/data-zta="product-info" href="\/shop\/p\/[^"]*activeVariant=([\d.]+)" title="([^"]+)"/g)].map((m) => [m[1], ent(m[2])])), out = [];
  for (const m of html.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/g)) { let d; try { d = JSON.parse(m[1]); } catch { continue; }
    for (const x of d["@graph"] ?? []) { const o = x.offers, n = noms.get(x.sku); if (x["@type"] !== "Product" || !n || !(Number(o?.price) > 0) || o.priceCurrency !== "EUR" || !/^https:\/\/www\.zooplus\.be\/shop\/p\//.test(o.url ?? "")) continue;
      // Un bon à cocher (« j'obtiens −15 % ») n'est pas le prix affiché à tous : on garde le prix sans le bon.
      const coupon = html.includes(`data-discount-shopidentifier-variant-id="${x.sku}"`), barre = [].concat(o.priceSpecification ?? []).find((s) => /Strikethrough/.test(s.priceType ?? ""));
      out.push({ id: `zooplus-${x.sku.replace(".", "-")}`, name: nomZoo(n), brand: (typeof x.brand === "string" ? x.brand : x.brand?.name ?? "").replace(/^[a-z]/, (c) => c.toUpperCase()) || null, gtin: /^\d{13}$/.test(x.gtin13 ?? "") ? x.gtin13 : null, image: /^https:\/\/media\.zooplus\.com\//.test(x.image ?? "") ? x.image.replace(/(\/bilder\/\d\/)\d+\//, "$1400/") : null, url: o.url, price: Number(coupon && barre ? barre.price : o.price), inStock: /InStock/i.test(o.availability ?? "") }); } }
  return out;
}
async function main() {
  const P = new Map(), gtin = new Map(); for (const f of await fs.readdir(DIR)) { const r = await json(path.join(DIR, f)); if (!r) continue; P.set(r.id, r); if (r.gtin) gtin.set(r.gtin, r.id); }
  const of = path.join(DATA, "offers.json"), db = await json(of, { seen: {}, map: {}, offers: {} }); let suivis = 0, neufs = 0, compares = 0, pages = 0;
  const garder = async (x, merchant, category) => {
    if (!x.image || !x.name) return;
    const autre = x.gtin && gtin.get(x.gtin);
    // Déjà suivi chez un autre marchand : on compare.
    if (autre && autre !== x.id && P.get(autre)?.merchant !== merchant) { const l = (db.offers[autre] ||= {}), h = l[merchant]?.h ?? []; l[merchant] = { u: x.url, p: x.price, s: x.inStock ? 1 : 0, d: today, h: h.length && h.at(-1)[1] === x.price ? h : [...h, [today, x.price]].slice(-120) }; compares++; return; }
    if (autre && autre !== x.id) return; // doublon chez le même marchand
    const rec = P.get(x.id); if (rec?.history.at(-1)?.d === today) return;
    const out = rec ?? { id: x.id, slug: `${slugify(x.name)}-${x.id.split("-").slice(1).join("")}`, merchant, url: x.url, category, firstSeen: today, history: [] };
    Object.assign(out, { name: x.name, brand: x.brand, image: x.image, gtin: x.gtin, url: x.url, category });
    noter(out, x); await fs.writeFile(path.join(DIR, `${x.id}.json`), JSON.stringify(out)); P.set(x.id, out); if (x.gtin) gtin.set(x.gtin, x.id); suivis++; if (!rec) neufs++;
  };
  const reste = () => (Date.now() - started) / 60000 < MAX && refus < 3;
  const okZ = await robots("https://www.zooplus.be");
  if (okZ) for (const { chemin, cat, n, non, min } of ZOO) for (let k = 1; k <= n && reste(); k++) {
    const u = `https://www.zooplus.be/shop/${chemin}${k > 1 ? `?p=${k}` : ""}`; if (!okZ(u)) break;
    const h = await page(u); await sleep(DELAY); if (!h) break; pages++; const l = zoo(h);
    for (const x of l) if (x.price >= min && !non.test(x.name)) await garder(x, "zooplus", cat);
    if (l.length < 40) break;
  }
  refus = 0; const okM = await robots("https://www.maxizoo.be");
  if (okM && reste()) {
    const xml = await page("https://www.maxizoo.be/sitemap-product-fr.xml"), urls = [...(xml ?? "").matchAll(/<loc>\s*([^<\s]+)/g)].map((m) => m[1]).filter(okM); let vus = 0;
    for (const { re, cat, non, n } of MAXI) for (const u of urls.filter((u) => re.test(u) && !non.test(u)).slice(0, n)) {
      if (!reste()) break; const id = `maxizoo-${u.match(/-(\d{5,})\/$/)?.[1]}`; if (P.get(id)?.history.at(-1)?.d === today) continue;
      const h = await page(u); await sleep(DELAY); vus++; const p = h && extractProduct(h); if (!p || p.currency !== "EUR" || !(p.price > 0)) continue;
      const image = /^https:\/\/media\.os\.fressnapf\.com\//.test(p.image ?? "") ? p.image : null;
      await garder({ id, name: p.name, brand: p.brand, gtin: /^\d{13}$/.test(p.gtin ?? "") ? p.gtin : null, image, url: u, price: p.price, inStock: p.inStock }, "maxizoo", cat);
    }
    console.log(`[maxizoo] ${vus} fiches lues`);
  }
  for (const l of Object.values(db.offers)) for (const m of ["zooplus", "maxizoo"]) if (l[m] && Date.now() - Date.parse(l[m].d) > 8 * 864e5) delete l[m];
  await fs.writeFile(of, JSON.stringify(db));
  console.log(`[animaux] ${pages} pages Zooplus, ${suivis} relevés dont ${neufs} nouveaux, ${compares} comparés${refus >= 3 ? ", accès refusé" : ""}`);
}
if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) main().catch((e) => { console.error(e); process.exit(1); });
