// Vanden Borre : lecture des pages de rayon (JSON-LD ItemList), une fois par jour. robots.txt vérifié, 1 page / 2,5 s, robot identifié.
import fs from "node:fs/promises";
import path from "node:path";
import { LISTES, ORIGINE } from "../config/listes.mjs";
import { CATEGORIES, PATISSIER } from "../config/categories.mjs";
import { SEULS_NL } from "../config/langues.mjs";
import { SEULS_FR } from "../config/merchants.mjs";
import { motif, rules } from "./offers.mjs";
import { noter, slugify } from "./collect.mjs";
import { BORNES, code, vraisemblable } from "./garder.mjs";
import { ecrire, lire } from "./fichiers.mjs";
import { same, toks } from "./match.mjs";
const DATA = path.join(path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), "data"), DIR = path.join(DATA, "products");
const UA = "QuandAcheterBot/1.0 (+https://quandacheter.com/robot; suivi d'historique de prix)", today = new Date().toISOString().slice(0, 10), started = Date.now();
const MAX = Number(process.env.LIST_MINUTES || 80), PAGES = 8, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const json = async (f, d) => { try { return JSON.parse(await fs.readFile(f, "utf8")); } catch { return d; } };
// « HX7400/06 » n'est pas « HX7400/01 ».
const kit = (t) => t.match(/\b[A-Z]{2,}\d{3,}[/-](\d{2})\b/i)?.[1] ?? "";
// Certaines pages de rayon mélangent deux types : le type lu dans l’adresse de la fiche décide.
const PAR_ADRESSE = { "machine-a-laver-sechante": "lave-linge-sechants", "micro-ondes-encastrable": "micro-ondes", "micro-onde": "micro-ondes" };
export const rayonDe = (url, cat) => PAR_ADRESSE[url.split("/fr/")[1]?.split("/")[0]] ?? cat;
// Un robot pâtissier vu dans une liste « robot chauffant » ou « multifonction » (Cooking Chef…) va dans son rayon.
const rayonNeuf = (x, cat) => cat === "robots-cuisine" && PATISSIER.test(x.name) ? "robots-patissiers" : rayonDe(x.url, cat);
let refus = 0;
async function page(u) {
  for (let i = 0; i < 2; i++) {
    try { const r = await fetch(u, { headers: { "User-Agent": UA, "Accept-Language": "fr-BE,fr;q=0.9" }, signal: AbortSignal.timeout(30000) });
      if ([401, 403, 429].includes(r.status)) { refus++; return null; }
      if (r.ok) { refus = 0; return new TextDecoder(/8859|latin/i.test(r.headers.get("content-type") ?? "") ? "latin1" : "utf-8").decode(await r.arrayBuffer()); }
      if (r.status === 404) return null; } catch {} await sleep(5000);
  }
  return null;
}
export function items(html) {
  for (const m of html.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/g)) { if (!m[1].includes('"ItemList"')) continue; let d; try { d = JSON.parse(m[1].replace(/,(\s*[}\]])/g, "$1").replace(/[\u0000-\u001f]+/g, " ")); } catch { continue; }
    return { total: Number(d.numberOfItems) || 0, list: (d.itemListElement ?? []).map((x) => x.item).filter((x) => x && /^\d{13}$/.test(x.gtin13 ?? "") && x.offers?.price > 0 && x.offers.priceCurrency === "EUR" && /^https:\/\/www\.vandenborre\.be\/fr\//.test(x.url ?? ""))
      // « Délai >3 sem. » (BackOrder) et « Disponibilité limitée » se commandent : seul OutOfStock vaut rupture.
      .map((x) => ({ name: nom(x.name, x.brand), brand: marque(x.brand), gtin: x.gtin13, url: x.url, image: /^https:\/\/image\.vandenborre\.be\//.test(x.image ?? "") ? x.image.replace("/superzoom/", "/300/") : null, price: Number(x.offers.price), stock: !/OutOfStock|SoldOut|Discontinued/i.test(x.offers.availability ?? "OutOfStock") })) }; }
  return { total: 0, list: [] };
}
// « BOSCH WGG244Z0FG SERIE 6 » -> « Bosch WGG244Z0FG Série 6 ».
const HAUT = new Set("OLED QLED LED UHD HDR TV XL XXL II III IV VI FE SE GPS LTE USB HD FHD EOS RF AEG LG TCL HP JBL MSI AOC DJI BLDC SMEG IS STM OSS PZ".split(" ")), TITRE = { SERIE: "Série", ANTHRACITE: "Anthracite", IPHONE: "iPhone", IPAD: "iPad", MACBOOK: "MacBook", AIRPODS: "AirPods", GARMIN: "Garmin", "DE'LONGHI": "De'Longhi", DELONGHI: "De'Longhi", OPPO: "OPPO", KITCHENAID: "KitchenAid", DREAME: "Dreame", AEG: "AEG", LG: "LG", HP: "HP", TCL: "TCL", BAUKNECHT: "Bauknecht", JVC: "JVC", SMEG: "Smeg", BLACKDECKER: "Black+Decker" };
const mot = (w) => TITRE[w] ?? (HAUT.has(w) || /\d/.test(w) || !/^[A-ZÀ-Ý'’&+-]{3,}$/.test(w) ? w : w[0] + w.slice(1).toLowerCase());
export const marque = (b) => String(b ?? "").trim().split(/\s+/).map(mot).join(" ") || null;
export function nom(n, b) { let t = String(n ?? "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, " ").trim(); if (b && !t.toUpperCase().startsWith(String(b).toUpperCase())) t = `${b} ${t}`; return t.split(" ").map(mot).join(" ").replace(/^(\S+(?: \S+)?) \1\b/i, "$1").replace(/®|™/g, "").replace(/^(\S+) - /, "$1 ").replace(/ - (?=[A-Z0-9/.-]*\d[A-Z0-9/.-]*$)/, " "); }
async function main() {
  const ok = await rules(ORIGINE); if (!ok) { console.log(`::warning::[vandenborre] robots.txt illisible (${motif(ORIGINE)}) : rayons Vanden Borre non relevés à ce passage, prix du flux Awin.`); return; }
  const P = [], file = new Map(), byGtin = new Map();
  // Même code-barres sur deux fiches : celle d'un autre magasin du site belge gagne, sinon la fiche Vanden Borre (lue en dernier) recevait le prix et le doublon revenait.
  for (const f of await fs.readdir(DIR)) { const r = await json(path.join(DIR, f)); if (!r?.history?.length) continue; file.set(r.id, f); if (r.gtin && !SEULS_NL.has(r.merchant) && !SEULS_FR.has(r.merchant) && (r.merchant !== "vandenborre" || !byGtin.has(code(r.gtin)))) byGtin.set(code(r.gtin), r.id); if (r.merchant !== "vandenborre") P.push({ id: r.id, name: r.name, brand: (r.brand || "").toLowerCase(), price: r.history.at(-1).p, cat: r.category }); }
  const by = {}; for (const p of P) for (const k of new Set([toks(p.name)[0], toks(p.brand)[0]].filter(Boolean))) (by[k] ||= []).push(p);
  const of = path.join(DATA, "offers.json"), db = await lire(of, { seen: {}, map: {}, offers: {} }), prixDe = new Map(P.map((p) => [p.id, p.price])), min = Object.fromEntries(CATEGORIES.map((c) => [c.slug, c.minPrice]));
  let pages = 0, compare = 0, suivis = 0, neufs = 0, ecartes = 0, vus = new Set();
  const k = Math.floor(Date.now() / 864e5) % LISTES.length;
  loop: for (const [chemin, cat, cree] of [...LISTES.slice(k), ...LISTES.slice(0, k)]) {
    if (process.env.RAYONS && !process.env.RAYONS.split(",").includes(cat)) continue;
    const seen = new Set();
    for (let n = 1; n <= PAGES; n++) {
      if ((Date.now() - started) / 60000 > MAX || refus >= 3) break loop;
      const u = `${ORIGINE}/fr/${chemin}${n > 1 ? `?page=${n}` : ""}`; if (!ok(u)) break;
      const h = await page(u); await sleep(2500); if (!h) break; pages++;
      const { total, list } = items(h), fresh = list.filter((x) => !seen.has(x.gtin)); fresh.forEach((x) => seen.add(x.gtin));
      for (const x of fresh) {
        if (vus.has(x.gtin)) continue; vus.add(x.gtin);
        // Un produit déjà suivi ailleurs : même code-barres, sinon même modèle.
        let id = byGtin.get(code(x.gtin)); if (id?.startsWith("vandenborre-")) id = undefined;
        if (!id) { const pool = new Set(toks(x.name).slice(0, 3).flatMap((w) => by[w] ?? [])), hits = [...pool].filter((p) => x.price >= p.price * 0.55 && x.price <= p.price * 1.8 && same(p.name, x.name) && kit(p.name) === kit(x.name)); if (hits.length === 1) id = hits[0].id; else if (hits.length > 1) continue; }
        // Même code-barres mais prix sans rapport avec la fiche (vraisemblable, garder.mjs) : ni offre ni nouvelle fiche.
        if (id && !vraisemblable(x.price, prixDe.get(id))) { delete db.offers[id]?.vandenborre; ecartes++; continue; }
        if (id) {
          const rf = path.join(DIR, file.get(id)), r = await json(rf); if (r && !r.gtin && !byGtin.has(code(x.gtin))) { r.gtin = x.gtin; byGtin.set(code(x.gtin), id); await fs.writeFile(rf, JSON.stringify(r)); }
          const l = (db.offers[id] ||= {}), o = l.vandenborre, hist = o?.h ?? []; l.vandenborre = { u: x.url, ...(o?.n && o.u === x.url ? { n: o.n } : {}), p: x.price, s: x.stock ? 1 : 0, d: today, h: hist.length && hist.at(-1)[1] === x.price ? hist : [...hist, [today, x.price]].slice(-120) }; compare++; continue;
        }
        if (!cree || x.price < (min[cat] ?? 0) || !x.image) continue;
        const nid = `vandenborre-${x.gtin}`, nf = path.join(DIR, `${nid}.json`), rec = await json(nf, null);
        const out = rec ?? { id: nid, slug: `${slugify(x.name)}-${x.gtin.slice(-7)}`, merchant: "vandenborre", url: x.url, category: rayonNeuf(x, cat), firstSeen: today, history: [] };
        if (out.history.at(-1)?.d === today) continue;
        Object.assign(out, { name: x.name, brand: x.brand, image: x.image, gtin: x.gtin, url: x.url, category: rayonDe(x.url, out.category) });
        const neuf = noter(out, { price: x.price, inStock: x.stock }); await fs.writeFile(nf, JSON.stringify(out)); if (!neuf) continue;
        file.set(nid, `${nid}.json`); byGtin.set(code(x.gtin), nid); suivis++; if (!rec) neufs++;
      }
      if (!fresh.length || seen.size >= total || list.length < 20) break;
    }
  }
  // Offre comparée plus vue depuis 8 jours : retirée.
  for (const l of Object.values(db.offers)) if (l.vandenborre && Date.now() - Date.parse(l.vandenborre.d) > 8 * 864e5) delete l.vandenborre;
  await ecrire(of, JSON.stringify(db));
  console.log(`[vandenborre] ${pages} pages, ${compare} prix comparés, ${suivis} fiches relevées dont ${neufs} nouvelles${ecartes ? `, ${ecartes} prix écartés (hors de ${BORNES[0]} à ${BORNES[1]} fois le prix de la fiche)` : ""}${refus >= 3 ? ", accès refusé" : ""}`);
}
if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) main().catch((e) => { console.error(e); process.exit(1); });
