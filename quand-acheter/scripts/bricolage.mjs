// Mr Bricolage : fiches produit (JSON-LD), une fois par jour. robots.txt vérifié (Crawl-delay 2 s respecté), robot identifié.
import fs from "node:fs/promises";
import path from "node:path";
import { BRICO, NON } from "../config/bricolage.mjs";
import { CATEGORIES } from "../config/categories.mjs";
import { extractProduct, robots } from "./collect.mjs";
import { DATA, UA, json, ouvrir, sleep, today } from "./garder.mjs";
const O = "https://www.mr-bricolage.be", ETAT = path.join(DATA, "bricolage.json"), started = Date.now(), MAX = Number(process.env.BRICO_MINUTES || 40), DELAY = 2500;
let refus = 0;
async function page(u) { for (let i = 0; i < 2; i++) { try { const r = await fetch(u, { headers: { "User-Agent": UA, "Accept-Language": "fr-BE,fr;q=0.9" }, signal: AbortSignal.timeout(60000) }); if ([401, 403, 429].includes(r.status)) { refus++; return null; } if (r.ok) { refus = 0; return await r.text(); } if (r.status === 404 || r.status === 410) return null; } catch {} await sleep(5000); } return null; }
const min = Object.fromEntries(CATEGORIES.map((c) => [c.slug, c.minPrice]));
// « … 18 V BOSCH » -> « … 18 V Bosch ».
export const propre = (n, b) => { const t = n.replace(/\s+/g, " ").trim(); if (!b || b !== b.toUpperCase() || b.length < 4) return t; const x = b.split(/\s+/).map((w) => w.length > 2 ? w[0] + w.slice(1).toLowerCase() : w).join(" "); return t.replace(new RegExp(b.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g"), x); };
async function main() {
  const ok = await robots(O); if (!ok) return; const e = await json(ETAT, { vu: "", urls: {} });
  if (Date.now() - Date.parse(e.vu || 0) > 6.5 * 864e5) {
    const rayon = Object.fromEntries(Object.entries(BRICO).flatMap(([c, l]) => l.map((s) => [s, c]))), urls = {};
    for (const k of [0, 1, 2]) { const x = await page(`${O}/1_fr_${k}_sitemap.xml`); await sleep(DELAY); for (const m of (x ?? "").matchAll(/https:\/\/www\.mr-bricolage\.be\/([a-z0-9-]+)\/\d+-[^<\]\s"]*?-(\d{13})\.html/g)) if (rayon[m[1]] && !NON.test(m[0].split("/").pop()) && ok(m[0])) urls[m[0]] = rayon[m[1]]; }
    if (Object.keys(urls).length > 50) { e.urls = urls; e.vu = new Date().toISOString(); await fs.writeFile(ETAT, JSON.stringify(e)); }
  }
  const { P, garder, fermer, n } = await ouvrir(["mrbricolage"]); let lus = 0, rates = 0;
  const L = Object.entries(e.urls), k = L.length ? (Math.floor(Date.now() / 864e5) * 97) % L.length : 0;
  for (const [u, cat] of [...L.slice(k), ...L.slice(0, k)]) {
    if ((Date.now() - started) / 60000 > MAX || refus >= 3) break;
    const ean = u.match(/-(\d{13})\.html$/)[1], id = `mrbricolage-${ean}`; if (P.get(id)?.history.at(-1)?.d === today) continue;
    const h = await page(u); await sleep(DELAY); lus++; const p = h && extractProduct(h); if (!p || p.currency !== "EUR") { rates++; continue; }
    if (p.price < (min[cat] ?? 0)) continue;
    const image = /^https:\/\/www\.mr-bricolage\.be\//.test(p.image ?? "") ? p.image : null, b = (p.brand ?? "").trim();
    await garder({ id, name: propre(p.name, b), brand: b && b === b.toUpperCase() && b.length > 3 ? b.split(/\s+/).map((w) => w[0] + w.slice(1).toLowerCase()).join(" ") : b || null, gtin: ean, image, url: u, price: p.price, inStock: p.inStock }, "mrbricolage", cat);
  }
  await fermer();
  console.log(`[bricolage] ${lus} fiches lues sur ${L.length}, ${n.suivis} relevés dont ${n.neufs} nouveaux, ${n.compares} comparés, ${rates} illisibles${refus >= 3 ? ", accès refusé" : ""}`);
}
if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) main().catch((x) => { console.error(x); process.exit(1); });
