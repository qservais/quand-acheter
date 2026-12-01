// Photographie quotidienne du marché suivi, pour tracer le baromètre dans le temps.
import fs from "node:fs/promises";
const D = new URL("../data/", import.meta.url), file = new URL("barometre.json", D), today = new Date().toISOString().slice(0, 10);
const med = (a) => { const s = a.toSorted((x, y) => x - y); return s.length ? s[s.length >> 1] : 0; }, rows = {};
for (const f of await fs.readdir(new URL("products/", D))) { const p = JSON.parse(await fs.readFile(new URL(`products/${f}`, D))), h = p.history?.at(-1), l = h && p.doubt > h.p && p.doubtDay >= h.d ? { ...h, p: p.doubt } : h; if (!l?.s || Date.parse(today) - Date.parse(p.lastSeen) > 10 * 864e5) continue;
  for (const k of ["tout", p.category]) { const r = (rows[k] ??= { ps: [], k: 0, low: 0 }); r.ps.push(l.p); const days = new Set(p.history.map((h) => h.d)).size; if (days >= 3) { r.k++; if (l.p <= Math.min(...p.history.map((h) => h.p)) * 1.005) r.low++; } } }
let db = []; try { db = JSON.parse(await fs.readFile(file, "utf8")); } catch {}
db = db.filter((x) => x.d !== today); db.push({ d: today, r: Object.fromEntries(Object.entries(rows).map(([k, r]) => [k, [r.ps.length, med(r.ps), r.k ? Math.round((r.low / r.k) * 100) : null]])) });
await fs.writeFile(file, JSON.stringify(db)); console.log("baromètre", db.length, "jours");
