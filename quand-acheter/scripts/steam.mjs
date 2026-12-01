// Jeux PC vendus en ligne : prix belges publiés par Steam (100 jeux par requête). robots.txt vérifié, robot identifié.
import fs from "node:fs/promises";
import path from "node:path";
import { noter, robots, slugify } from "./collect.mjs";
const DATA = path.join(path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), "data"), DIR = path.join(DATA, "products"), ETAT = path.join(DATA, "steam.json");
const UA = "QuandAcheterBot/1.0 (+https://quandacheter.com/robot; suivi d'historique de prix)", today = new Date().toISOString().slice(0, 10), MAX = 320, NEUFS = Number(process.env.STEAM_NEUFS || 160), S = "https://store.steampowered.com";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), json = async (f, d) => { try { return JSON.parse(await fs.readFile(f, "utf8")); } catch { return d; } };
async function lire(u) { for (let i = 0; i < 3; i++) { try { const r = await fetch(u, { headers: { "User-Agent": UA, "Accept-Language": "fr-BE,fr;q=0.9" }, signal: AbortSignal.timeout(25000) }); if (r.ok) return await r.json(); if ([401, 403].includes(r.status)) return null; if (r.status === 429) await sleep(60000); } catch {} await sleep(4000); } return null; }
const net = (t) => String(t ?? "").replace(/[®™©]/g, "").replace(/\s+/g, " ").trim();
async function main() {
  const ok = await robots(S); if (!ok) return; const api = `${S}/api/appdetails`; if (!ok(api) || !ok(`${S}/search/results/`)) { console.log("[steam] robots.txt l'interdit."); return; }
  const e = await json(ETAT, { vu: "", ids: [], non: [] });
  // Une fois par semaine : les jeux les plus vendus et les plus joués.
  if (Date.now() - Date.parse(e.vu || 0) > 6.5 * 864e5) {
    const ids = [...e.ids];
    for (let k = 0; k < 4; k++) { const d = await lire(`${S}/search/results/?filter=topsellers&cc=be&l=french&category1=998&infinite=1&start=${k * 100}&count=100`); await sleep(2000); ids.push(...[...(d?.results_html ?? "").matchAll(/data-ds-appid="(\d+)"/g)].map((m) => Number(m[1]))); }
    const top = await lire("https://api.steampowered.com/ISteamChartsService/GetMostPlayedGames/v1/"); ids.push(...(top?.response?.ranks ?? []).map((r) => r.appid));
    e.ids = [...new Set(ids)].filter((i) => !e.non.includes(i)); e.vu = new Date().toISOString();
  }
  let neufs = 0, suivis = 0;
  for (const id of e.ids) {
    const f = path.join(DIR, `steam-${id}.json`); if (await json(f, null)) continue; if (neufs >= NEUFS) break;
    if ((await fs.readdir(DIR)).filter((x) => x.startsWith("steam-")).length >= MAX) break;
    const d = (await lire(`${api}?appids=${id}&cc=be&l=french`))?.[id]; await sleep(1700); if (!d) continue;
    const x = d.data, po = x?.price_overview;
    if (!d.success || x.type !== "game" || x.is_free || !po || po.currency !== "EUR" || po.initial < 500 || x.release_date?.coming_soon || Number(x.required_age) >= 18 && (x.content_descriptors?.ids ?? []).some((c) => c === 3 || c === 4) || (x.content_descriptors?.ids ?? []).includes(3)) { if (d.success && !x?.release_date?.coming_soon) e.non.push(id); continue; }
    const name = net(x.name), out = { id: `steam-${id}`, slug: `${slugify(name)}-pc-${id}`, merchant: "steam", url: `${S}/app/${id}/`, category: "jeux-pc", firstSeen: today, history: [], name, brand: net(x.publishers?.[0] ?? x.developers?.[0]) || null, image: (x.header_image ?? "").replace(/\?.*$/, "") || null, gtin: null, mpn: null };
    if (!/^https:\/\/shared\.(fastly|akamai)\.steamstatic\.com\//.test(out.image ?? "")) continue;
    noter(out, { price: po.final / 100, inStock: true }); await fs.writeFile(f, JSON.stringify(out)); neufs++;
  }
  const ids = (await fs.readdir(DIR)).filter((x) => /^steam-\d+\.json$/.test(x)).map((x) => x.slice(6, -5));
  for (let k = 0; k < ids.length; k += 100) {
    const d = await lire(`${api}?appids=${ids.slice(k, k + 100).join(",")}&cc=be&filters=price_overview`); await sleep(2000);
    for (const id of ids.slice(k, k + 100)) { const po = d?.[id]?.data?.price_overview; if (!po || po.currency !== "EUR" || !(po.final > 0)) continue; const f = path.join(DIR, `steam-${id}.json`), r = await json(f, null); if (!r) continue; const prix = po.final / 100;
      // Une promo Steam dépasse souvent 40 % : le prix vient de l'API du magasin, inutile d'attendre une confirmation.
      const l = r.history.at(-1); if (l && Math.abs(prix - l.p) / l.p > 0.4) { r.doubt = prix; r.doubtAt = "2000-01-01T00:00Z"; } noter(r, { price: prix, inStock: true }); await fs.writeFile(f, JSON.stringify(r)); suivis++; }
  }
  await fs.writeFile(ETAT, JSON.stringify(e)); console.log(`[steam] ${neufs} nouveaux jeux, ${suivis} prix relevés sur ${ids.length}`);
}
if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) main().catch((x) => { console.error(x); process.exit(1); });
