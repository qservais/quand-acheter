// Import ponctuel : prix publics archivés par la Wayback Machine (JSON-LD schema.org de la page produit).
// Les points importés portent a:1 ; ils sont affichés mais n'entrent pas dans le verdict (trop espacés).
import fs from "node:fs/promises";
const DIR = new URL("../data/products/", import.meta.url);
const UA = "QuandAcheterBot/1.0 (+https://quandacheter.com/robot)";
const MAX = Number(process.env.MAX_CAPTURES || 8);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(u) {
  for (let i = 0; i < 4; i++) {
    try { const r = await fetch(u, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(60000) }); if (r.ok) return await r.text(); if (r.status === 404) return null; } catch {}
    await sleep(8000 * (i + 1));
  }
  return null;
}
function extract(html, id) {
  for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)) {
    let d; try { d = JSON.parse(m[1].trim()); } catch { continue; }
    for (const x of [].concat(d["@graph"] || d)) {
      if (!x || ![].concat(x["@type"]).includes("Product") || !String(x.url || x["@id"] || "").includes(`/${id}/`)) continue;
      const o = [].concat(x.offers || [])[0], p = Number(String(o?.price ?? "").replace(",", "."));
      if (p > 0 && (o.priceCurrency || "EUR") === "EUR") return { p, s: /OutOfStock|SoldOut|Discontinued/i.test(o.availability || "") ? 0 : 1 };
    }
  }
  return null;
}
const FIN = Date.now() + Number(process.env.IMPORT_MINUTES || 600) * 60000;
let added = 0, prods = 0, failed = 0;
for (const f of await fs.readdir(DIR)) {
  const file = new URL(f, DIR), rec = JSON.parse(await fs.readFile(file, "utf8"));
  if (rec.merchant !== "coolblue" || (process.env.SINCE && rec.firstSeen < process.env.SINCE) || Date.now() > FIN) continue;
  const id = rec.url.match(/\/(\d{4,})\//)?.[1]; if (!id) continue;
  const cdx = await get(`https://web.archive.org/cdx/search/cdx?url=${encodeURIComponent(rec.url)}&output=text&fl=timestamp&filter=statuscode:200&collapse=timestamp:8`);
  await sleep(1500);
  if (cdx === null) { failed++; continue; }
  const have = new Set(rec.history.map((h) => h.d)), pts = [];
  for (const t of cdx.trim().split("\n").filter(Boolean).slice(-MAX)) {
    const d = `${t.slice(0, 4)}-${t.slice(4, 6)}-${t.slice(6, 8)}`; if (have.has(d)) continue;
    const html = await get(`https://web.archive.org/web/${t}id_/${rec.url}`); await sleep(1500);
    const x = html && extract(html, id); if (x) pts.push({ d, ...x, a: 1 }); else failed++;
  }
  if (!pts.length) continue;
  rec.history = [...rec.history, ...pts].sort((a, b) => a.d.localeCompare(b.d));
  await fs.writeFile(file, JSON.stringify(rec)); added += pts.length; prods++;
  console.log(rec.name, pts.map((p) => `${p.d}:${p.p}`).join(" "));
}
console.log(`FIN ${added} points sur ${prods} produits, ${failed} échecs`);
