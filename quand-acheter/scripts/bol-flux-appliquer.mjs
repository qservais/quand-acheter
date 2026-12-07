// Prix des flux marchands lus chaque nuit par notre serveur OVH et déposés dans la branche donnees-bol :
// flux bol (scripts/bol-flux.mjs, bol-flux.json) et flux Awin (scripts/awin-flux.mjs, awin-flux.json).
// node scripts/bol-flux-appliquer.mjs <copie de la branche>
//  1. Si bol-flux.json a moins de 26 heures : prix du jour des fiches bol, prix bol des fiches des autres marchands
//     (« Où l'acheter ») et courbe des prix de bol lui-même (data/bol.json). bol.mjs et bolhist.mjs sautent ensuite ces produits.
//  2. Si awin-flux.json a moins de 26 heures : prix du jour des fiches des marchands Awin (Coolblue…) et leur prix sur les autres fiches.
//  3. Écrit dans la copie la liste des codes-barres suivis (eans.txt) et la version des lecteurs que le serveur doit lancer.
import fs from "node:fs/promises";
import path from "node:path";
import { noter } from "./collect.mjs";
import { DATA, DIR, json, today } from "./garder.mjs";
import { SEULS_NL } from "../config/langues.mjs";
import { MERCHANTS } from "../config/merchants.mjs";
const DOSSIER = process.argv[2];
if (!DOSSIER) { console.error("usage : node scripts/bol-flux-appliquer.mjs <copie de la branche donnees-bol>"); process.exit(1); }
// Un point par jour : le dernier prix lu remplace celui du même jour.
const point = (h, prix, n) => h.at(-1)?.[1] === prix ? h : [...h.filter(([d]) => d !== today), [today, prix]].slice(-n);
// Lien belge en français : le flux donne la page néerlandaise.
const be = (u) => u && /^https:\/\/www\.bol\.com\//.test(u) ? u.replace(/^https:\/\/www\.bol\.com\/(nl|be)\/(nl|fr)\//, "https://www.bol.com/be/fr/") : null;
const flux = await json(path.join(DOSSIER, "bol-flux.json"), null), age = flux ? (Date.now() - Date.parse(flux.genere)) / 36e5 : Infinity;
const P = []; for (const f of await fs.readdir(DIR)) { const r = await json(path.join(DIR, f)); if (r?.gtin && !SEULS_NL.has(r.merchant)) P.push(r); } // fiches du site néerlandais seul : jamais comparées (comme garder.mjs)
if (age < 26) {
  const OF = path.join(DATA, "offers.json"), BJ = path.join(DATA, "bol.json"), db = await json(OF, { seen: {}, map: {}, offers: {} }), bol = await json(BJ, {});
  let fiches = 0, offres = 0, courbes = 0;
  for (const r of P) {
    const x = flux.p[r.gtin]; if (!x) continue;
    const [prix, vendeur, url] = x;
    if (r.merchant === "bol") {
      if (r.history.at(-1)?.d === today) continue;
      if (noter(r, { price: prix, inStock: true })) fiches++;
      await fs.writeFile(path.join(DIR, `${r.id}.json`), JSON.stringify(r)); continue;
    }
    const o = db.offers[r.id]?.bol, u = o?.u ?? be(url);
    if (u) { const h = o?.h ?? []; (db.offers[r.id] ||= {}).bol = { u, p: prix, s: 1, d: today, h: point(h, prix, 120) }; offres++; }
    // Courbe : seulement le prix de bol lui-même, pas celui d'un vendeur partenaire (comme bolhist.mjs).
    if (vendeur === "B") { const c = (bol[r.id] ||= { h: [] }); c.v = today; c.h = point(c.h, prix, 200); courbes++; }
  }
  await fs.writeFile(OF, JSON.stringify(db)); await fs.writeFile(BJ, JSON.stringify(bol));
  console.log(`[flux bol] relevé de ${flux.genere} : ${fiches} fiches bol, ${offres} prix bol sur d'autres fiches, ${courbes} courbes`);
} else console.log(flux ? `[flux bol] relevé trop ancien (${flux.genere}), ignoré` : "[flux bol] pas encore de relevé du serveur");
// Flux Awin : un annonceur par marchand du site (champ awin de config/merchants.mjs).
const awin = await json(path.join(DOSSIER, "awin-flux.json"), null), ageA = awin ? (Date.now() - Date.parse(awin.genere)) / 36e5 : Infinity;
const PAR_MID = Object.fromEntries(MERCHANTS.filter((m) => m.awin && !m.disabled).map((m) => [m.awin, m.id]));
// Un relevé sans v ≥ 2 a été lu avant que les flux d'occasion soient écartés : il peut mêler prix reconditionnés et neufs.
if (ageA < 26 && awin.v >= 2) {
  const OF = path.join(DATA, "offers.json"), db = await json(OF, { seen: {}, map: {}, offers: {} });
  let fiches = 0, offres = 0;
  for (const r of P) {
    for (const [mid, [prix, stock, url]] of Object.entries(awin.p[r.gtin] ?? {})) {
      const m = PAR_MID[mid]; if (!m) continue;
      if (r.merchant === m) {
        if (r.history.at(-1)?.d === today) continue; // déjà relevé aujourd'hui sur sa page
        if (noter(r, { price: prix, inStock: !!stock })) fiches++;
        await fs.writeFile(path.join(DIR, `${r.id}.json`), JSON.stringify(r)); continue;
      }
      const o = db.offers[r.id]?.[m], u = url || o?.u; if (!u) continue;
      (db.offers[r.id] ||= {})[m] = { u, p: prix, s: stock ? 1 : 0, d: today, h: point(o?.h ?? [], prix, 120) }; offres++;
    }
  }
  await fs.writeFile(OF, JSON.stringify(db));
  console.log(`[flux awin] relevé de ${awin.genere} : ${fiches} fiches, ${offres} prix sur d'autres fiches`);
} else console.log(awin ? `[flux awin] relevé ${ageA < 26 ? "lu avant le tri des flux d'occasion" : "trop ancien"} (${awin.genere}), ignoré` : "[flux awin] pas encore de relevé du serveur");
await fs.writeFile(path.join(DOSSIER, "eans.txt"), [...new Set(P.map((r) => r.gtin))].sort().join("\n") + "\n");
for (const f of ["bol-flux.mjs", "awin-flux.mjs"]) await fs.copyFile(path.join(path.dirname(new URL(import.meta.url).pathname), f), path.join(DOSSIER, f));
