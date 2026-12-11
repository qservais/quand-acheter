// Historique des prix bol : un relevé par jour par notre propre /api/bol (limites de bol respectées), pour ce que le flux bol ne couvre pas
// (codes-barres du dernier flux : data/bol-flux-eans.json, écrit par bol-flux-appliquer.mjs) :
// - fiches bol absentes du flux, sans prix depuis plus d'un jour : d'abord, la plus ancienne d'abord, leur prix noté sur la fiche ;
// - fiches des autres marchands au code-barres connu : courbe de bol lui-même (data/bol.json).
// Une réponse sans prix de bol : la fiche est laissée 14 jours (bol.json, n : jour de la réponse).
import fs from "node:fs/promises";
import path from "node:path";
import { noter } from "./collect.mjs";
import { SEULS_FR } from "../config/merchants.mjs"; // fiches France seulement : bol ne livre pas la France
const DATA = path.join(path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), "data"), today = new Date().toISOString().slice(0, 10);
const MAX = Number(process.env.BOL_MAX || 330), BASE = process.env.BOL_URL || "https://quandacheter.com/api/bol", sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const json = async (f, d) => { try { return JSON.parse(await fs.readFile(f, "utf8")); } catch { return d; } };
const file = path.join(DATA, "bol.json"), db = await json(file, {}), P = [];
// Liste du flux ignorée s'il a plus de 48 heures : bolhist reprend alors tous les produits.
const fe = await json(path.join(DATA, "bol-flux-eans.json"), null), flux = new Set(fe && Date.now() - Date.parse(fe.genere) < 48 * 36e5 ? fe.e : []);
const hier = new Date(Date.now() - 864e5).toISOString().slice(0, 10), pause = (o) => o?.n && Date.now() - Date.parse(o.n) < 14 * 864e5;
for (const f of await fs.readdir(path.join(DATA, "products"))) {
  const r = await json(path.join(DATA, "products", f));
  if (!r?.gtin || SEULS_FR.has(r.merchant) || !r.history?.length || flux.has(r.gtin) || pause(db[r.id])) continue;
  const j = Date.now() - Date.parse(r.lastSeen);
  // Fiche bol : tant qu'elle est en ligne (10 jours sans prix et elle quitte le site), si ni le flux ni bol.mjs ne l'ont relevée hier ou aujourd'hui.
  if (r.merchant === "bol" ? j < 10 * 864e5 && r.lastSeen < hier : j < 5 * 864e5) P.push(r);
}
// Fiches bol d'abord, la plus anciennement relevée d'abord ; puis le plus ancien relevé, les produits high-tech avant l'électroménager à égalité.
const cle = (p) => (p.merchant === "bol" ? `0${p.lastSeen}` : `1${db[p.id]?.v ?? ""}`);
P.sort((a, b) => cle(a).localeCompare(cle(b)) || Number(a.merchant !== "coolblue") - Number(b.merchant !== "coolblue"));
let n = 0, ok = 0, okBol = 0, sans = 0, ko = 0;
for (const p of P.slice(0, MAX)) {
  if (db[p.id]?.v === today) continue; if (ko >= 4) { console.log("bol indisponible, arrêt."); break; }
  try { const r = await fetch(`${BASE}?fiche=${p.slug}`, { signal: AbortSignal.timeout(20000) }); n++;
    // 503 : limite d'appels, bol refuse ou ne répond pas ; inutile d'insister.
    if (r.status === 503) { console.log(`[bol] /api/bol : 503 (${(await r.json().catch(() => null))?.erreur ?? "?"}), arrêt.`); break; }
    if (r.status !== 200) ko++; else { ko = 0; const b = await r.json();
      if (p.merchant === "bol") {
        // Fiche bol : son prix du jour, offre de bol ou d'un partenaire (comme le flux).
        if (b.prix > 0) { noter(p, { price: b.prix, inStock: true }); await fs.writeFile(path.join(DATA, "products", `${p.id}.json`), JSON.stringify(p)); if (db[p.id]) delete db[p.id].n; ok++; okBol++; }
        else { (db[p.id] ||= {}).n = today; sans++; }
      } else { const o = (db[p.id] ||= { h: [] }); o.v = today;
        // Seulement le prix de bol lui-même, pas celui d'un vendeur tiers.
        if (b.prix > 0 && !b.vendeur) { if (o.h.at(-1)?.[1] !== b.prix) o.h = [...o.h, [today, b.prix]].slice(-200); delete o.n; ok++; } else { o.n = today; sans++; } } } } catch { ko++; }
  await sleep(5000);
}
await fs.writeFile(file, JSON.stringify(db));
console.log(`[bol] ${n} produits lus sur ${P.length} hors du flux (${flux.size} codes-barres dans le flux), ${ok} prix dont ${okBol} de fiches bol, ${sans} sans prix de bol (laissés 14 jours)`);
