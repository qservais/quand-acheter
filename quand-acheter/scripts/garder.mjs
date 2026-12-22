// Range un prix lu : nouvelle fiche, nouveau relevé, ou prix comparé sur la fiche d'un autre marchand (même code-barres).
import fs from "node:fs/promises";
import path from "node:path";
import { noter, slugify } from "./collect.mjs";
import { SEULS_NL } from "../config/langues.mjs";
import { SEULS_FR } from "../config/merchants.mjs";
import { propre } from "../config/noms-nl.mjs";
const COTES_SEULES = /^([^,]{0,14}, )?\d+(?:[.,]\d+)? x \d+/;
export const DATA = path.join(path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), "data"), DIR = path.join(DATA, "products");
export const UA = "QuandAcheterBot/1.0 (+https://quandacheter.com/robot; suivi d'historique de prix)", today = new Date().toISOString().slice(0, 10);
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), json = async (f, d) => { try { return JSON.parse(await fs.readFile(f, "utf8")); } catch { return d; } };
export async function ouvrir(marchands) {
  const P = new Map(), gtin = new Map(), OF = path.join(DATA, "offers.json"), db = await json(OF, { seen: {}, map: {}, offers: {} }), n = { suivis: 0, neufs: 0, compares: 0 };
  // Les fiches réservées au site néerlandais ont leur propre table de codes-barres : jamais fusionnées avec celles du site français.
  // Les fiches France seulement (SEULS_FR) aussi : un magasin belge n'y pose jamais son prix (la fiche serait absente du site belge).
  // Dans l'autre sens, un produit d'un magasin France seulement déjà suivi sur une fiche belge devient une offre de cette fiche (montrée en France seulement).
  const gtinNl = new Map(), gtinFr = new Map(), table = (m) => SEULS_NL.has(m) ? gtinNl : SEULS_FR.has(m) ? gtinFr : gtin;
  const trouver = (m, g) => SEULS_FR.has(m) ? gtin.get(g) ?? gtinFr.get(g) : table(m).get(g);
  for (const f of await fs.readdir(DIR)) { const r = await json(path.join(DIR, f)); if (!r) continue; P.set(r.id, r); if (r.gtin) table(r.merchant).set(r.gtin, r.id); }
  async function garder(x, merchant, category, neuve = true) {
    x = { ...x, name: propre(x.name) }; if (!x.image || !x.name) return;
    const autre = x.gtin && trouver(merchant, x.gtin);
    if (autre && autre !== x.id && P.get(autre)?.merchant !== merchant) { const l = (db.offers[autre] ||= {}), h = l[merchant]?.h ?? []; l[merchant] = { u: x.url, p: x.price, s: x.inStock ? 1 : 0, d: today, h: h.length && h.at(-1)[1] === x.price ? h : [...h, [today, x.price]].slice(-120) }; n.compares++; return; }
    if (autre && autre !== x.id) return; // doublon chez le même marchand
    const rec = P.get(x.id); if (rec?.history.at(-1)?.d === today || (!rec && !neuve)) return;
    const out = rec ?? { id: x.id, slug: x.slug ?? `${slugify(x.name)}-${x.id.split("-").slice(1).join("")}`, merchant, url: x.url, category, firstSeen: today, history: [] };
    // Une fiche nommée d'après ses seules cotes (« 177 x 221 x 137 cm », ancien défaut de nomBol) reprend une adresse lisible dès qu'elle a un vrai nom.
    if (rec && COTES_SEULES.test(rec.name) && !COTES_SEULES.test(x.name)) out.slug = `${slugify(x.name)}-${x.id.split("-").slice(1).join("")}`;
    Object.assign(out, { name: x.name, brand: x.brand, image: x.image, gtin: x.gtin, url: x.url, category });
    noter(out, x); await fs.writeFile(path.join(DIR, `${x.id}.json`), JSON.stringify(out)); P.set(x.id, out); if (x.gtin) table(merchant).set(x.gtin, x.id); n.suivis++; if (!rec) n.neufs++;
  }
  async function fermer() { for (const l of Object.values(db.offers)) for (const m of marchands) if (l[m] && Date.now() - Date.parse(l[m].d) > 8 * 864e5) delete l[m]; await fs.writeFile(OF, JSON.stringify(db)); }
  return { P, garder, fermer, n, db, trouver };
}
