// Historique des prix bol : un relevé par jour des produits au code-barres connu, par notre propre /api/bol (limites de bol respectées).
import fs from "node:fs/promises";
import path from "node:path";
import { SEULS_FR } from "../config/merchants.mjs"; // fiches France seulement : bol ne livre pas la France
const DATA = path.join(path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), "data"), today = new Date().toISOString().slice(0, 10);
const MAX = Number(process.env.BOL_MAX || 330), BASE = process.env.BOL_URL || "https://quandacheter.com/api/bol", sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const json = async (f, d) => { try { return JSON.parse(await fs.readFile(f, "utf8")); } catch { return d; } };
const file = path.join(DATA, "bol.json"), db = await json(file, {}), P = [];
for (const f of await fs.readdir(path.join(DATA, "products"))) { const r = await json(path.join(DATA, "products", f)); if (r?.gtin && r.merchant !== "bol" && !SEULS_FR.has(r.merchant) && r.history?.length && Date.now() - Date.parse(r.lastSeen) < 5 * 864e5) P.push(r); }
// Le plus ancien relevé d'abord ; les produits high-tech avant l'électroménager à égalité.
P.sort((a, b) => (db[a.id]?.v ?? "").localeCompare(db[b.id]?.v ?? "") || Number(a.merchant !== "coolblue") - Number(b.merchant !== "coolblue"));
let n = 0, ok = 0, ko = 0;
for (const p of P.slice(0, MAX)) {
  if (db[p.id]?.v === today) continue; if (ko >= 4) { console.log("bol indisponible, arrêt."); break; }
  try { const r = await fetch(`${BASE}?fiche=${p.slug}`, { signal: AbortSignal.timeout(20000) }); n++;
    if (r.status !== 200) ko++; else { ko = 0; const b = await r.json(), o = (db[p.id] ||= { h: [] }); o.v = today;
      // Seulement le prix de bol lui-même, pas celui d'un vendeur tiers.
      if (b.prix > 0 && !b.vendeur) { if (o.h.at(-1)?.[1] !== b.prix) o.h = [...o.h, [today, b.prix]].slice(-200); ok++; } } } catch { ko++; }
  await sleep(5000);
}
await fs.writeFile(file, JSON.stringify(db)); console.log(`[bol] ${n} produits lus, ${ok} prix`);
