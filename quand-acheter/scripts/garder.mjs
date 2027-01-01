// Range un prix lu : nouvelle fiche, nouveau relevé, ou prix comparé sur la fiche d'un autre marchand (même code-barres).
import { NOMS, RANGEMENT, rayonBol } from "../config/rangement.mjs";
import fs from "node:fs/promises";
import path from "node:path";
import { noter, slugify } from "./collect.mjs";
import { ecrire, lire } from "./fichiers.mjs";
import { SEULS_NL } from "../config/langues.mjs";
import { SEULS_FR } from "../config/merchants.mjs";
import { propre } from "../config/noms-nl.mjs";
import { autreProduit } from "./autre-produit.mjs";
const COTES_SEULES = /^([^,]{0,14}, )?\d+(?:[.,]\d+)? x \d+/;
// QA_DONNEES : dossier de données fabriquées, pour les tests (tests/flux-appliquer.test.mjs).
export const DATA = process.env.QA_DONNEES || path.join(path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), "data"), DIR = path.join(DATA, "products");
export const UA = "QuandAcheterBot/1.0 (+https://quandacheter.com/robot; suivi d'historique de prix)", today = new Date().toISOString().slice(0, 10);
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), json = async (f, d) => { try { return JSON.parse(await fs.readFile(f, "utf8")); } catch { return d; } };
// Code-barres sans ses zéros de tête : « 0017817852470 » (bol) et « 17817852470 » (Coolblue) sont le même produit.
// Sert de clé partout où deux fiches ou une fiche et un flux sont rapprochés ; la fiche garde son code tel qu'il a été lu.
export const code = (e) => e ? String(e).replace(/^0+/, "") : e;
// Prix d'un autre magasin posé sur une fiche par le code-barres : entre la moitié et le double du prix de la fiche. Au-delà, c'est un autre
// conditionnement sous le même code ou une erreur du flux (litière à 0,90 € contre 27,39 €, lave-linge à 949 000 €) : l'offre n'est pas posée,
// et celle déjà posée est retirée. Même ordre que offers.mjs (0,55 à 1,8 pour un rapprochement par le nom). Fiche sans prix : rien à comparer.
// 0,4 à 2,5 : entre 0,4 et 0,5 les écarts sont souvent vrais (vendeur de bol contre prix catalogue) ; les erreurs nettes sont en dessous (mesure du 23/12/2026 : 41 offres écartées sur 18 508).
export const BORNES = [0.4, 2.5], prixFiche = (r) => r?.history?.findLast((h) => !h.a)?.p;
export const vraisemblable = (prix, ref) => !(ref > 0) || (prix >= ref * BORNES[0] && prix <= ref * BORNES[1]);
export async function ouvrir(marchands) {
  const P = new Map(), gtin = new Map(), OF = path.join(DATA, "offers.json"), db = await lire(OF, { seen: {}, map: {}, offers: {} }), n = { suivis: 0, neufs: 0, compares: 0, ecartes: 0 };
  // Les fiches réservées au site néerlandais ont leur propre table de codes-barres : jamais fusionnées avec celles du site français.
  // Les fiches France seulement (SEULS_FR) aussi : un magasin belge n'y pose jamais son prix (la fiche serait absente du site belge).
  // Dans l'autre sens, un produit d'un magasin France seulement déjà suivi sur une fiche belge devient une offre de cette fiche (montrée en France seulement).
  const gtinNl = new Map(), gtinFr = new Map(), table = (m) => SEULS_NL.has(m) ? gtinNl : SEULS_FR.has(m) ? gtinFr : gtin;
  const trouver = (m, g) => SEULS_FR.has(m) ? gtin.get(code(g)) ?? gtinFr.get(code(g)) : table(m).get(code(g));
  for (const f of await fs.readdir(DIR)) { const r = await json(path.join(DIR, f)); if (!r) continue; P.set(r.id, r); if (r.gtin) table(r.merchant).set(code(r.gtin), r.id); }
  async function garder(x, merchant, category, neuve = true) {
    x = { ...x, name: NOMS[x.id] ?? propre(x.name) }; if (!x.image || !x.name || RANGEMENT[x.id] === null) return;
    category = merchant === "bol" ? rayonBol(x.id, x.name, category) : RANGEMENT[x.id] ?? category; // fiche corrigée à la main (config/rangement.mjs)
    const autre = x.gtin && trouver(merchant, x.gtin);
    if (autre && autre !== x.id && P.get(autre)?.merchant !== merchant && !vraisemblable(x.price, prixFiche(P.get(autre)))) { delete db.offers[autre]?.[merchant]; n.ecartes++; return; }
    if (merchant === "bol" && autre && autre !== x.id && P.get(autre)?.merchant !== "bol" && autreProduit(P.get(autre), [x.url])) { delete db.offers[autre]?.bol; return; } // bol a attaché le code-barres à un autre produit
    if (autre && autre !== x.id && P.get(autre)?.merchant !== merchant) { const l = (db.offers[autre] ||= {}), o = l[merchant], h = o?.h ?? []; l[merchant] = { u: x.url, ...(o?.n && o.u === x.url ? { n: o.n } : {}), p: x.price, s: x.inStock ? 1 : 0, d: today, h: h.length && h.at(-1)[1] === x.price ? h : [...h, [today, x.price]].slice(-120) }; n.compares++; return; }
    if (autre && autre !== x.id) return; // doublon chez le même marchand
    const rec = P.get(x.id); if (rec?.history.at(-1)?.d === today || (!rec && !neuve)) return;
    const out = rec ?? { id: x.id, slug: x.slug ?? `${slugify(x.name)}-${x.id.split("-").slice(1).join("")}`, merchant, url: x.url, category, firstSeen: today, history: x.avant ? [{ ...x.avant, s: 1 }] : [] }; // avant : prix du même flux noté la veille des soldes (scripts/prix-avant-soldes.mjs)
    // Une fiche nommée d'après ses seules cotes (« 177 x 221 x 137 cm », ancien défaut de nomBol) reprend une adresse lisible dès qu'elle a un vrai nom.
    if (rec && COTES_SEULES.test(rec.name) && !COTES_SEULES.test(x.name)) out.slug = `${slugify(x.name)}-${x.id.split("-").slice(1).join("")}`;
    Object.assign(out, { name: x.name, brand: x.brand, image: x.image, gtin: x.gtin, url: x.url, category });
    noter(out, x); await fs.writeFile(path.join(DIR, `${x.id}.json`), JSON.stringify(out)); P.set(x.id, out); if (x.gtin) table(merchant).set(code(x.gtin), x.id); n.suivis++; if (!rec) n.neufs++;
  }
  async function fermer() { for (const l of Object.values(db.offers)) for (const m of marchands) if (l[m] && Date.now() - Date.parse(l[m].d) > 8 * 864e5) delete l[m]; await ecrire(OF, JSON.stringify(db)); if (n.ecartes) console.log(`[offres] ${n.ecartes} prix écartés : hors de ${BORNES[0]} à ${BORNES[1]} fois le prix de la fiche du même code-barres`); }
  return { P, garder, fermer, n, db, trouver };
}
