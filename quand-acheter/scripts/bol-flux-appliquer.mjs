// Prix bol du flux partenaire, lu chaque nuit par notre serveur OVH (scripts/bol-flux.mjs) et déposé dans la branche donnees-bol.
// node scripts/bol-flux-appliquer.mjs <copie de la branche>
//  1. Si bol-flux.json a moins de 26 heures : prix du jour des fiches bol, prix bol des fiches des autres marchands
//     (« Où l'acheter ») et courbe des prix de bol lui-même (data/bol.json). bol.mjs et bolhist.mjs sautent ensuite ces produits.
//  2. Écrit dans la copie la liste des codes-barres suivis (eans.txt) et la version du lecteur que le serveur doit lancer.
import fs from "node:fs/promises";
import path from "node:path";
import { noter } from "./collect.mjs";
import { DATA, DIR, json, today } from "./garder.mjs";
import { SEULS_NL } from "../config/langues.mjs";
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
await fs.writeFile(path.join(DOSSIER, "eans.txt"), [...new Set(P.map((r) => r.gtin))].sort().join("\n") + "\n");
await fs.copyFile(path.join(path.dirname(new URL(import.meta.url).pathname), "bol-flux.mjs"), path.join(DOSSIER, "bol-flux.mjs"));
