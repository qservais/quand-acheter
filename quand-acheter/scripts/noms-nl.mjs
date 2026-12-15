// Noms et adresses en néerlandais publiés par les magasins eux-mêmes, pour wanneerkopen.com. Une lecture par semaine et par rayon.
// Maxi Zoo : la fiche, une seule fois. Steam : le nom néerlandais des jeux.
import fs from "node:fs/promises";
import path from "node:path";
import { rules } from "./offers.mjs";
const DATA = path.join(path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), "data"), DIR = path.join(DATA, "products"), SORTIE = path.join(DATA, "nl.json");
const UA = "QuandAcheterBot/1.0 (+https://quandacheter.com/robot; suivi d'historique de prix)", today = new Date().toISOString().slice(0, 10), t0 = Date.now(), MAX = Number(process.env.NL_MINUTES || 45);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), json = async (f, d) => { try { return JSON.parse(await fs.readFile(f, "utf8")); } catch { return d; } };
let refus = 0;
async function page(u, lang = "nl-BE,nl;q=0.9") {
  try { const r = await fetch(u, { headers: { "User-Agent": UA, "Accept-Language": lang }, signal: AbortSignal.timeout(30000) });
    if ([401, 403, 429].includes(r.status)) { refus++; return null; } if (!r.ok) return null; refus = 0;
    return new TextDecoder(/8859|latin/i.test(r.headers.get("content-type") ?? "") ? "latin1" : "utf-8").decode(await r.arrayBuffer()); } catch { return null; }
}
const propre = (t) => String(t ?? "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/\s+/g, " ").trim();
const alt = (h, code) => [...h.matchAll(/<link[^>]+hreflang[^>]+>/gi)].map((m) => m[0]).filter((l) => new RegExp(`hreflang="${code}"`, "i").test(l)).map((l) => propre(l.match(/href="([^"]+)"/i)?.[1]))[0];
const db = await json(SORTIE, { rayons: {}, p: {} }); db.rayons ??= {}; db.p ??= {};
const maxi = [];
for (const f of await fs.readdir(DIR)) { const r = await json(path.join(DIR, f)); if (!r?.id) continue; if (r.merchant === "maxizoo" && !db.p[r.id]) maxi.push(r); }
const enc = () => (Date.now() - t0) / 60000 < MAX && refus < 3, ecrire = () => fs.writeFile(SORTIE, JSON.stringify({ rayons: db.rayons, p: Object.fromEntries(Object.entries(db.p).sort(([a], [b]) => a.localeCompare(b))) }, null, 0).replace(/(\],|\{)"(?=[a-z]+-)/g, '$1\n"') + "\n");
let n = 0, ok;
ok = maxi.length ? await rules("https://www.maxizoo.be") : null;
for (const r of ok ? maxi : []) { if (!enc()) break; const h = await page(r.url, "fr-BE"); await sleep(2500); const u = h && alt(h, "nl-BE"); if (!u || !ok(u)) continue;
  const g = await page(u); await sleep(2500); const t = propre(g?.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1]?.replace(/<[^>]+>/g, " ")) || null; db.p[r.id] = [t, u.replace("https://www.maxizoo.be/", "")]; n++; if (n % 20 === 0) await ecrire(); }
// Steam : le nom néerlandais (souvent l'anglais) des jeux dont le titre est traduit en français.
const jeux = []; for (const f of await fs.readdir(DIR)) if (f.startsWith("steam-")) { const r = await json(path.join(DIR, f)); if (r?.id && !db.p[r.id] && /[àâçéèêëîïôûù]|\b(?:le|la|les|et|du|des|de|un|une)\b|L['’]/i.test(r.name)) jeux.push(r); }
for (const r of jeux) { if (!enc()) break; const id = r.url.match(/\/app\/(\d+)/)?.[1]; if (!id) continue; try { const d = (await (await fetch(`https://store.steampowered.com/api/appdetails?appids=${id}&filters=basic&l=dutch&cc=be`, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(20000) })).json())[id]; if (d?.success) { db.p[r.id] = [propre(d.data.name).replace(/[®™©]/g, ""), ""]; n++; } } catch {} await sleep(1600); }
await ecrire(); console.log(`[nl] ${n} fiches lues, ${Object.keys(db.p).length} connues, ${Math.round((Date.now() - t0) / 60000)} min`);
