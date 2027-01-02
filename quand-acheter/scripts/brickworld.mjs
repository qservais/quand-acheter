// Brickworld (brickworld.be, sets LEGO ; annonceur Awin 132015, accepté le 26 décembre 2026) : lu une fois par jour par le relevé (collect-prices.yml).
// Sa boutique ne donne aucun code-barres (ni sur ses pages, ni dans son flux Awin : 0 produit relié sur 492 le 26/12/2026) : tout se relie par le numéro du set.
// Source : sa liste publique de produits en français (fr/products.json, 250 par page ; robots.txt vérifié, robot identifié, une page toutes les 2,5 s).
// node scripts/brickworld.mjs
//  1. Set déjà suivi sur la fiche d'un autre magasin (même numéro) : son prix devient une offre de cette fiche (offers.json).
//     Numéro d'une fiche : celui du catalogue LEGO.com (flux Daisycon 18488, colonnes model et ean), sinon le seul nombre à cinq chiffres de son nom.
//  2. Fiche Brickworld déjà créée : prix du jour. Un produit retiré de sa boutique n'est plus relevé : sa fiche quitte le site après 10 jours sans prix.
//  3. Nouvelle fiche (rayon LEGO) : seulement pour un set absent du catalogue LEGO.com (retiré, exclusif, cadeau d'achat…), en stock, avec photo,
//     au prix minimum du rayon. Un set encore vendu par LEGO.com n'a pas de fiche Brickworld : il arrive par bol, avec son code-barres.
//     Catalogue LEGO.com illisible ce jour-là : aucune fiche créée (rien ne dit si le set est encore vendu), le reste est fait.
//  4. wanneerkopen.com : le nom néerlandais de chaque fiche Brickworld vient de la même liste en néerlandais (products.json, mêmes produits, mêmes adresses
//     sans « /fr/ ») et va dans data/nl.json, une fois pour toutes (il fait l'adresse publiée). Liste néerlandaise illisible : aucune fiche créée ce jour-là.
import fs from "node:fs/promises";
import path from "node:path";
import { noter, slugify } from "./collect.mjs";
import { BORNES, DIR, UA, ouvrir, prixFiche, sleep, today, vraisemblable } from "./garder.mjs";
import { rules } from "./offers.mjs";
import { ecrire, lire as lireFichier } from "./fichiers.mjs";
import { CATEGORIES } from "../config/categories.mjs";
import { daisyconAccepte } from "../config/merchants.mjs";
const ORIGINE = "https://brickworld.be", RAYON = "lego", PAGES = 10;
// Même adresse que le lecteur du serveur (scripts/awin-flux.mjs) : flux public lié à notre média, sans clé.
const LEGO_COM = "https://daisycon.io/datafeed/?media_id=458049&standard_id=1&language_code=fr&locale_id=5&type=JSON&program_id=18488&html_transform=none&rawdata=false&encoding=utf8&general=false";

// Un produit de la liste → ce qu'on en garde, ou null : sans numéro de set à la fin du titre (créations maison, minifigurines à l'unité), d'occasion, sans prix.
// « Train de voyageurs express - 60337 » → « LEGO Train de voyageurs express 60337 ».
export function lire(p) {
  const titre = String(p?.title ?? "").replace(/[®™]/g, "").replace(/\s+/g, " ").trim(), m = titre.match(/^(.*?)\s*[-–]\s*(\d{4,7})$/), v = p?.variants?.[0], price = Number(v?.price);
  // Occasion : dite dans le titre, l'adresse ou les étiquettes selon le produit (« Le Colisée - 10276 », adresse colosseum-pre-loved-10276, étiquette Preloved).
  if (!m || !p.handle || !(price > 0) || /occasion|seconde main|pre-?loved|tweedehands/i.test(`${titre} ${p.handle} ${(p.tags ?? []).join(" ")}`)) return null;
  const image = p.images?.[0]?.src;
  return { ref: String(p.id), numero: m[2], name: `${/^lego\b/i.test(m[1]) ? "" : "LEGO "}${m[1]} ${m[2]}`, url: `${ORIGINE}/fr/products/${p.handle}`,
    image: /^https:\/\/cdn\.shopify\.com\//.test(image ?? "") ? `${image}${image.includes("?") ? "&" : "?"}width=600` : null, price, inStock: !!v.available };
}
// Numéro de set lu dans le nom d'une fiche : le seul nombre à cinq chiffres (« LEGO City 60337 Le train… »), sinon rien.
export const numeroFiche = (nom) => { const n = new Set(String(nom ?? "").match(/\b\d{5}\b/g)); return n.size === 1 ? [...n][0] : null; };

async function main() {
  const ok = await rules(ORIGINE); if (!ok) { console.log("::warning::[brickworld] robots.txt illisible : Brickworld non relevé à ce passage."); return; }
  // Liste entière dans une langue (« fr/ » ou « » pour le néerlandais), ou null si une page manque.
  const liste = async (langue) => {
    const tout = [];
    for (let n = 1; n <= PAGES; n++) {
      const u = `${ORIGINE}/${langue}products.json?limit=250&page=${n}`; if (!ok(u)) break;
      let l = null; try { const r = await fetch(u, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(60000) }); if (r.ok) l = (await r.json()).products; else console.log(`::warning::[brickworld] page ${n} refusée (${r.status})`); } catch (e) { console.log(`::warning::[brickworld] page ${n} : ${e.message}`); }
      await sleep(2500); if (!Array.isArray(l)) return null;
      tout.push(...l); if (l.length < 250) break;
    }
    return tout;
  };
  const lus = await liste("fr/"); if (!lus) return; // liste incomplète : rien n'est écrit, les prix d'hier restent
  const enNl = await liste(""), nomsNl = new Map((enNl ?? []).map((p) => [String(p.id), lire(p)?.name]));
  if (!enNl) console.log("::warning::[brickworld] liste néerlandaise illisible : aucune nouvelle fiche à ce passage.");
  // Catalogue LEGO.com : numéro de set → code-barres.
  let actuels = null;
  if (daisyconAccepte(18488)) try {
    const r = await fetch(LEGO_COM, { signal: AbortSignal.timeout(300000) }), l = r.ok ? ((await r.json()).datafeed?.programs ?? []).flatMap((x) => x.products ?? []) : [];
    if (l.length >= 500) actuels = new Map(l.map(({ product_info: x }) => [String(x.model ?? "").trim(), String(x.ean ?? "").trim()]).filter(([n]) => /^\d{4,7}$/.test(n)));
  } catch { /* signalé plus bas */ }
  if (!actuels) console.log("::warning::[brickworld] catalogue LEGO.com illisible : aucune nouvelle fiche à ce passage.");

  const { P: TOUT, garder, fermer, n, db, trouver } = await ouvrir(["brickworld"]), parNumero = new Map();
  for (const [numero, ean] of actuels ?? []) { const id = ean && trouver("brickworld", ean); if (id && TOUT.get(id)?.merchant !== "brickworld") parNumero.set(numero, id); }
  const reliees = new Set(parNumero.values());
  for (const r of TOUT.values()) { const k = r.category === RAYON && r.merchant !== "brickworld" && !reliees.has(r.id) && numeroFiche(r.name); if (k && !parNumero.has(k)) parNumero.set(k, r.id); }
  const min = CATEGORIES.find((c) => c.slug === RAYON)?.minPrice ?? 0;
  // Une fiche par numéro de set : la boutique liste parfois deux fois le même (« Super Robot - 31124 », le 26/12/2026).
  const pris = new Set([...TOUT.values()].filter((r) => r.merchant === "brickworld").map((r) => r.name.match(/\d+$/)?.[0]));
  const NL = path.join(DIR, "..", "nl.json"), nl = await lireFichier(NL, { rayons: {}, p: {} }); nl.p ??= {};
  let produits = 0, offres = 0, prixDuJour = 0, ecartes = 0, nommees = 0;
  const nommer = (id) => { const nom = nomsNl.get(id.replace("brickworld-", "")); if (nom && !nl.p[id]) { nl.p[id] = [nom, ""]; nommees++; } return !!nl.p[id]; };
  for (const p of lus) {
    const x = lire(p); if (!x) continue; produits++;
    const autre = parNumero.get(x.numero), id = `brickworld-${x.ref}`, rec = TOUT.get(id), s = x.inStock ? 1 : 0;
    if (autre) {
      // Même numéro, prix sans rapport (boîte de 36 sachets contre le sachet seul) : pas d'offre.
      if (!vraisemblable(x.price, prixFiche(TOUT.get(autre)))) { ecartes++; continue; }
      const l = (db.offers[autre] ||= {}), o = l.brickworld, h = o?.h ?? [];
      // Deux produits pour un numéro : en stock d'abord, puis le moins cher.
      if (o?.d === today && o.u !== x.url && (o.s > s || (o.s === s && o.p <= x.price))) continue;
      l.brickworld = { u: x.url, p: x.price, s, d: today, h: h.at(-1)?.[1] === x.price ? h : [...h.filter(([d]) => d !== today), [today, x.price]].slice(-120) }; offres++; continue;
    }
    if (rec) { nommer(id); if (noter(rec, x)) prixDuJour++; rec.url = x.url; await fs.writeFile(path.join(DIR, `${id}.json`), JSON.stringify(rec)); continue; }
    if (!actuels || actuels.has(x.numero) || pris.has(x.numero) || !x.inStock || !x.image || x.price < min || !nommer(id)) continue;
    pris.add(x.numero);
    await garder({ id, slug: `${slugify(x.name)}-${x.ref.slice(-7)}`, name: x.name, brand: "LEGO", image: x.image, url: x.url, price: x.price, inStock: true }, "brickworld", RAYON);
  }
  await fermer();
  // Même mise en forme que bol-flux-appliquer.mjs : une fiche par ligne.
  if (nommees) await ecrire(NL, JSON.stringify({ rayons: nl.rayons ?? {}, p: Object.fromEntries(Object.entries(nl.p).sort(([a], [b]) => a.localeCompare(b))) }, null, 0).replace(/(\],|\{)"(?=[a-z]+-)/g, '$1\n"') + "\n");
  console.log(`[brickworld] ${lus.length} produits lus, ${produits} sets : ${offres} prix sur d'autres fiches, ${prixDuJour} prix du jour, ${n.neufs} nouvelles fiches, ${nommees} noms néerlandais${ecartes ? `, ${ecartes} prix écartés (hors de ${BORNES[0]} à ${BORNES[1]} fois le prix de la fiche)` : ""}`);
}
if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) main().catch((e) => { console.error(e); process.exit(1); });
