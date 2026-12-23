// IKEA Belgique : fiches produit (JSON-LD), les plus anciennes d'abord. robots.txt vérifié (fiches /p/ autorisées), robot identifié, une page toutes les 3 s.
// Liste des fiches : sitemaps publics fr-BE (et nl-BE pour l'adresse néerlandaise), relus chaque semaine.
import fs from "node:fs/promises";
import path from "node:path";
import { rayonIkea } from "../config/ikea.mjs";
import { CATEGORIES } from "../config/categories.mjs";
import { extractProduct, robots } from "./collect.mjs";
import { DATA, UA, json, ouvrir, sleep, today } from "./garder.mjs";
import { ecrire, lire } from "./fichiers.mjs";
const O = "https://www.ikea.com", ETAT = path.join(DATA, "ikea.json"), NL = path.join(DATA, "nl.json"), started = Date.now(), MAX = Number(process.env.IKEA_MINUTES || 40), DELAY = 3000;
let refus = 0;
async function page(u, lang = "fr-BE,fr;q=0.9") { for (let i = 0; i < 2; i++) { try { const r = await fetch(u, { headers: { "User-Agent": UA, "Accept-Language": lang }, signal: AbortSignal.timeout(60000) }); if ([401, 403, 429].includes(r.status)) { refus++; return null; } if (r.ok) { refus = 0; return await r.text(); } if (r.status === 404 || r.status === 410) return null; } catch {} await sleep(5000); } return null; }
const min = Object.fromEntries(CATEGORIES.map((c) => [c.slug, c.minPrice]));
const numero = (u) => u.match(/-(s?\d{8})\/?$/)?.[1];
// « VIMLE Canapé 3 places - Mosshed brun-rouge 90x200 cm » -> « VIMLE Canapé 3 places, Mosshed brun-rouge, 90x200 cm ».
export const nom = (n) => n.replace(/\s+/g, " ").trim().replace(/\s+-\s+/, ", ").replace(/,?\s+(\d[\d.,/-]*(?:x\d[\d.,/-]*)+ ?cm)$/, ", $1");
// Combinaisons sans dimensions dans le nom : largeur totale des caissons (la profondeur varie avec les portes).
export function mesure(h) {
  let w = 0;
  for (const m of h.matchAll(/product-card__title notranslate">(\d+) x ([^<]+)<\/span><span class="pipf-product-card__name">[^<]*<\/span><span class="pipf-product-card__measurement-text">(\d+)x\d+x\d+ cm</g)) if (/caisson|armoire d['’]angle|kledingkastframe/i.test(m[2])) w += Number(m[1]) * Number(m[3]);
  return w || null;
}
const image = (i) => { const u = typeof i === "string" ? i : i?.contentUrl ?? i?.url; return /^https:\/\/www\.ikea\.com\/be\/(fr|nl)\/images\/products\//.test(u ?? "") ? u.replace(/\?.*$/, "") + "?f=s" : null; };
async function sitemaps(lang) { const l = []; for (let k = 1; k <= 12; k++) { const x = await page(`${O}/sitemaps/prod-${lang}-BE_${k}.xml`); await sleep(DELAY); if (!x) break; for (const m of x.matchAll(/<loc>(https:\/\/www\.ikea\.com\/be\/[a-z]{2}\/p\/[^<]+)<\/loc>/g)) l.push(m[1]); } return l; }
async function main() {
  const ok = await robots(O); if (!ok) return; const e = await json(ETAT, { vu: "", urls: {}, nl: {} });
  if (Date.now() - Date.parse(e.vu || 0) > 6.5 * 864e5) {
    const urls = {}, compte = {};
    for (const u of await sitemaps("fr")) { const c = ok(u) && rayonIkea(u, compte); if (c) urls[u] = c; }
    if (Object.keys(urls).length > 200) {
      const garde = new Set(Object.keys(urls).map(numero)), nl = {};
      for (const u of await sitemaps("nl")) { const k = numero(u); if (k && garde.has(k) && ok(u)) nl[k] = u.replace(`${O}/`, ""); }
      Object.assign(e, { vu: new Date().toISOString(), urls, nl: Object.keys(nl).length > 200 ? nl : e.nl }); await fs.writeFile(ETAT, JSON.stringify(e));
    }
  }
  const { P, garder, fermer, n } = await ouvrir(["ikea"]), db = await lire(NL, { rayons: {}, p: {} }); db.p ??= {};
  let lus = 0, rates = 0, noms = 0;
  // Fiches jamais lues d'abord (armoires PAX en tête), puis les plus anciennes.
  const rang = (x) => (P.get(x[2])?.lastSeen ?? (/\/p\/(skytta-)?pax-/.test(x[0]) ? "0" : "1"));
  const L = Object.entries(e.urls).map(([u, c]) => [u, c, `ikea-${numero(u)}`]).sort((a, b) => rang(a).localeCompare(rang(b)));
  for (const [u, cat, id] of L) {
    const temps = (Date.now() - started) / 60000; if (temps > MAX || refus >= 3) break;
    if (P.get(id)?.history.at(-1)?.d === today) continue;
    const h = await page(u); await sleep(DELAY); lus++; const p = h && extractProduct(h); if (!p || p.currency !== "EUR") { rates++; continue; }
    if (p.price < (min[cat] ?? 0)) continue;
    const plus = /\d+x\d+/.test(p.name) ? null : mesure(h), name = nom(p.name) + (plus ? `, ${plus} cm de large` : "");
    await garder({ id, name, brand: "IKEA", gtin: null, image: image(p.image), url: u, price: p.price, inStock: p.inStock }, "ikea", cat);
    // Nom néerlandais publié par IKEA (wanneerkopen.com), lu une seule fois par fiche.
    const c = e.nl?.[numero(u)];
    if (c && !db.p[id] && P.has(id) && temps < MAX * 0.85) {
      const g = await page(`${O}/${c}`, "nl-BE,nl;q=0.9"); await sleep(DELAY); const q = g && extractProduct(g);
      if (q?.name) { db.p[id] = [nom(q.name) + (plus && !/\d+x\d+/.test(q.name) ? `, ${plus} cm breed` : ""), c]; noms++; }
    }
  }
  await fermer();
  if (noms) await ecrire(NL, JSON.stringify({ rayons: db.rayons, p: Object.fromEntries(Object.entries(db.p).sort(([a], [b]) => a.localeCompare(b))) }, null, 0).replace(/(\],|\{)"(?=[a-z]+-)/g, '$1\n"') + "\n");
  console.log(`[ikea] ${lus} fiches lues sur ${L.length}, ${n.suivis} relevés dont ${n.neufs} nouveaux, ${noms} noms néerlandais, ${rates} illisibles${refus >= 3 ? ", accès refusé" : ""}`);
}
if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) main().catch((x) => { console.error(x); process.exit(1); });
