// Collecteur autonome : lancé chaque jour par GitHub Actions (gratuit), écrit dans data/ puis commit.
// Respecte robots.txt (Disallow simples), 1 requête / 1,5 s par domaine, ne lit que des prix publics.
import fs from "node:fs/promises";
import path from "node:path";
import { MERCHANTS } from "../config/merchants.mjs";
import { CATEGORIES, categorize } from "../config/categories.mjs";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const DATA = path.join(ROOT, "data");
const PER_CATEGORY = Number(process.env.PER_CATEGORY || 40); // produits suivis par catégorie et marchand
const DELAY = Number(process.env.DELAY_MS || 1500);
const MAX_MINUTES = Number(process.env.MAX_MINUTES || 40);
const UA = "QuandAcheterBot/1.0 (+https://quandacheter.com/robot; suivi d'historique de prix)";
const started = Date.now();
const today = new Date().toISOString().slice(0, 10);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(url) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { headers: { "User-Agent": UA, "Accept-Language": "fr-BE,fr;q=0.9" }, redirect: "follow" });
      if (r.ok) return await r.text();
      if (r.status === 404 || r.status === 410) return null;
    } catch {}
    await sleep(3000 * (i + 1));
  }
  return null;
}

async function robots(origin) {
  let txt = "";
  try {
    const r = await fetch(origin + "/robots.txt", { headers: { "User-Agent": UA } });
    // Sans robots.txt lisible (403, 5xx…), on ne relève rien. Un 404 signifie « pas de règles ».
    if (r.ok) txt = await r.text(); else if (r.status !== 404) { console.log(`[robots] ${origin} : HTTP ${r.status}, marchand ignoré.`); return null; }
  } catch { console.log(`[robots] ${origin} injoignable, marchand ignoré.`); return null; }
  if (/<html/i.test(txt)) { console.log(`[robots] ${origin} : réponse invalide, marchand ignoré.`); return null; }
  const rules = []; let applies = false;
  for (const line of txt.split("\n")) {
    const [k, ...v] = line.split(":"); const val = v.join(":").trim();
    if (/^user-agent$/i.test(k.trim())) applies = val === "*" || /quandacheter/i.test(val);
    else if (applies && /^disallow$/i.test(k.trim()) && val) rules.push(val);
  }
  const toRe = (r) => new RegExp("^" + r.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\\\$$/, "$"));
  const res = rules.map(toRe);
  return (u) => { const p = new URL(u).pathname; return !res.some((re) => re.test(p)); };
}

const locs = (xml) => [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1].replace(/&amp;/g, "&"));

async function discover(m, need, rejected) {
  // Parcourt l'index de sitemaps jusqu'à trouver assez de produits par catégorie.
  const found = {}; const queue = [m.sitemapIndex, ...(m.sitemaps || [])], stats = []; let seen = 0;
  while (queue.length && seen < 750) {
    const xml = await get(queue.shift()); seen++; await sleep(500);
    if (!xml) continue;
    stats.push(locs(xml).length);
    for (const u of locs(xml)) {
      if (/\.xml(\.gz)?$/.test(u)) { queue.push(u); continue; }
      if (!m.productUrl.test(u) || rejected.has(u)) continue;
      const cat = categorize(decodeURIComponent(u));
      if (!cat || (need[cat] ?? 0) <= 0) continue;
      (found[cat] ||= []).push(u); need[cat]--;
    }
    if (Object.values(need).every((n) => n <= 0)) break;
  }
  console.log(`[${m.id}] adresses lues par sitemap :`, stats.length, "fichiers,", stats.reduce((a, b) => a + b, 0), "adresses");
  return found;
}

function extractProduct(html) {
  for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)) {
    let d; try { d = JSON.parse(m[1].trim()); } catch { continue; }
    const items = [].concat(d["@graph"] || d);
    for (const x of items) {
      if (!x || ![].concat(x["@type"]).includes("Product")) continue;
      let o = [].concat(x.offers || [])[0]; if (!o) continue;
      if (o["@type"] === "AggregateOffer") o = { ...o, price: o.lowPrice };
      const price = Number(String(o.price ?? "").replace(",", "."));
      if (!price) continue;
      return {
        name: String(x.name || "").trim(),
        brand: typeof x.brand === "string" ? x.brand : x.brand?.name || null,
        image: [].concat(x.image || [])[0] || null,
        gtin: x.gtin13 || x.gtin || x.gtin12 || x.ean || null,
        mpn: x.mpn || null,
        price, currency: o.priceCurrency || "EUR",
        inStock: !/OutOfStock|SoldOut|Discontinued/i.test(o.availability || ""),
      };
    }
  }
  return null;
}

const slugify = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
const readJson = async (f, d) => { try { return JSON.parse(await fs.readFile(f, "utf8")); } catch { return d; } };

async function main() {
  await fs.mkdir(path.join(DATA, "products"), { recursive: true });
  const tracked = await readJson(path.join(DATA, "tracked.json"), {});
  const rejected = new Set(await readJson(path.join(DATA, "rejected.json"), [])); // { merchantId: { cat: [urls] } }
  let updated = 0, failed = 0;

  for (const m of MERCHANTS.filter((m) => !m.disabled)) {
    const origin = m.origin;
    const allowed = await robots(origin);
    if (!allowed) continue;
    const t = (tracked[m.id] ||= {});
    const need = Object.fromEntries(CATEGORIES.map((c) => [c.slug, PER_CATEGORY - (t[c.slug]?.length || 0)]));
    if (Object.values(need).some((n) => n > 0)) {
      const found = await discover(m, need, rejected);
      for (const [cat, urls] of Object.entries(found)) t[cat] = [...new Set([...(t[cat] || []), ...urls.filter(allowed)])];
      console.log(`[${m.id}] découverte :`, Object.fromEntries(Object.entries(t).map(([k, v]) => [k, v.length])));
    }

    // Les catégories changent d'ordre chaque jour : si le temps manque, ce ne sont pas toujours les mêmes qui attendent.
    const entries = Object.entries(t), k = entries.length ? Math.floor(Date.now() / 864e5) % entries.length : 0;
    for (const [cat, urls] of [...entries.slice(k), ...entries.slice(0, k)]) {
      for (const url of [...urls]) {
        if ((Date.now() - started) / 60000 > MAX_MINUTES) { console.log("Temps max atteint, reprise demain."); break; }
        const id = `${m.id}-${(url.match(/\/(\d{4,})\b/) || [, slugify(url)])[1]}`;
        const file = path.join(DATA, "products", `${id}.json`);
        const rec = await readJson(file, null);
        if (rec?.history?.at(-1)?.d === today) continue; // déjà relevé aujourd'hui
        const html = allowed(url) ? await get(url) : null;
        await sleep(DELAY);
        const p = html && extractProduct(html);
        if (!p) { failed++; continue; }
        const realCat = categorize(p.name + " " + url, p.price);
        if (!realCat) { rejected.add(url); t[cat] = t[cat].filter((u) => u !== url); await fs.rm(file, { force: true }); continue; } // accessoire : on arrête de suivre
        const out = rec || { id, slug: `${slugify(p.name)}-${id.split("-").pop()}`, merchant: m.id, url, category: cat, firstSeen: today, history: [] };
        Object.assign(out, { name: p.name, brand: p.brand, image: p.image, gtin: p.gtin || out.gtin || null, mpn: p.mpn, category: realCat, lastSeen: today });
        // Prix douteux : un écart de plus de 40 % doit être confirmé au relevé suivant.
        const prev = out.history.filter((h) => !h.a).at(-1)?.p;
        if (prev && Math.abs(p.price - prev) / prev > 0.4 && out.doubt !== p.price) { out.doubt = p.price; await fs.writeFile(file, JSON.stringify(out)); console.log(`[doute] ${p.name} : ${prev} -> ${p.price}`); continue; }
        delete out.doubt;
        out.history.push({ d: today, p: p.price, s: p.inStock ? 1 : 0 });
        await fs.writeFile(file, JSON.stringify(out));
        updated++;
      }
    }
  }
  await fs.writeFile(path.join(DATA, "tracked.json"), JSON.stringify(tracked, null, 1));
  await fs.writeFile(path.join(DATA, "rejected.json"), JSON.stringify([...rejected]));
  await fs.writeFile(path.join(DATA, "meta.json"), JSON.stringify({ lastRun: new Date().toISOString(), updated, failed }, null, 1));
  console.log(`Terminé : ${updated} prix relevés, ${failed} échecs.`);
}
main().catch((e) => { console.error(e); process.exit(1); });
