// Flux produits Effinity (programmes acceptés : Costway…), lus chaque matin par le relevé (collect-prices.yml) ; s'il a échoué, repris en journée (flux-journee.yml).
// node scripts/effinity.mjs   — clé EFFINITY_API_KEY (secret du dépôt) ; sans clé, rien n'est fait.
// 1. Liste des flux du compte (API Effinity, productfeeds.json?filter=mines). Le flux d'un annonceur qui est un marchand de config/merchants.mjs
//    (champ effinity = id_affilieur) est lu ; un autre flux est seulement signalé (programme accepté : marchand et rayons à ajouter).
// 2. Fiche déjà suivie (identifiant : marchand + référence du flux) : prix du jour, un point par jour (historique par noter, comme les autres flux).
//    Un produit sorti du flux n'est plus relevé : sa fiche quitte le site après 10 jours sans prix.
// 3. Code-barres déjà suivi sur la fiche d'un autre marchand : le prix devient une offre de cette fiche (offers.json), montrée seulement là où le marchand livre.
// 4. Nouvelles fiches : en stock, avec photo, dans un rayon existant (règles de config/effinity.mjs), un seul modèle par coloris, un rayon à tour de rôle,
//    plafonds par rayon et par marchand (fiches relevées ces 10 derniers jours). Les fiches d'un marchand qui ne livre que la France ne vont que sur /fr/ (SEULS_FR).
// La clé n'apparaît jamais dans le journal. L'API refuse la même demande deux fois dans l'heure : un refus est signalé, le passage suivant réessaie.
// EFFINITY_SI_ABSENT=1 : rien si les flux ont déjà été lus aujourd'hui (passage en journée).
// Essai local sans API : EFFINITY_FICHIER=<flux.csv> [EFFINITY_MARCHAND=costway] node scripts/effinity.mjs
import fs from "node:fs/promises";
import path from "node:path";
import readline from "node:readline";
import { createReadStream } from "node:fs";
import { Readable } from "node:stream";
import { noter, slugify } from "./collect.mjs";
import { DATA, DIR, json, ouvrir, today } from "./garder.mjs";
import { CATEGORIES, categorize } from "../config/categories.mjs";
import { MERCHANTS } from "../config/merchants.mjs";
import { EFFINITY } from "../config/effinity.mjs";

const CLE = process.env.EFFINITY_API_KEY ?? "", FICHIER = process.env.EFFINITY_FICHIER ?? "";
const masquer = (t) => (CLE ? String(t).split(CLE).join("KEY").split(encodeURIComponent(CLE)).join("KEY") : String(t));
const MF = path.join(DATA, "meta.json"), meta = await json(MF, {});
if (!CLE && !FICHIER) { console.log("[effinity] pas de clé EFFINITY_API_KEY : rien à lire"); process.exit(0); }
if (process.env.EFFINITY_SI_ABSENT === "1" && meta.flux?.effinity?.slice(0, 10) === today) { console.log(`[effinity] flux déjà lus aujourd'hui (${meta.flux.effinity})`); process.exit(0); }

// Une ligne du CSV (« ; », champs entre guillemets, "" pour un guillemet).
function champs(l, sep = ";") {
  const out = []; let i = 0;
  while (i <= l.length) {
    if (l[i] === '"') {
      let j = i + 1, s = "";
      for (;;) { const k = l.indexOf('"', j); if (k < 0) { s += l.slice(j); i = l.length; break; } if (l[k + 1] === '"') { s += l.slice(j, k + 1); j = k + 2; continue; } s += l.slice(j, k); i = k + 1; break; }
      out.push(s); if (l[i] !== sep) break; i++; if (i === l.length) { out.push(""); break; }
    } else {
      const k = l.indexOf(sep, i); if (k < 0) { out.push(l.slice(i)); break; }
      out.push(l.slice(i, k)); i = k + 1; if (i === l.length) { out.push(""); break; }
    }
  }
  return out;
}
// Produits du flux, lus ligne à ligne (69 Mo pour Costway : jamais tout le texte en mémoire). Un champ peut contenir un saut de ligne : la ligne attend alors la suivante.
async function* lignes(flux) {
  let tete = null, attente = "";
  for await (const brute of readline.createInterface({ input: flux, crlfDelay: Infinity })) {
    const l = attente ? `${attente}\n${brute}` : brute;
    if ((l.match(/"/g)?.length ?? 0) % 2) { attente = l; continue; }
    attente = ""; if (!l.trim()) continue;
    const c = champs(l.replace(/^﻿/, ""));
    if (!tete) { tete = c; continue; }
    if (c.length === tete.length) yield Object.fromEntries(tete.map((h, i) => [h, c[i]]));
  }
}
const prix = (t) => { const n = Number(String(t ?? "").replace(/\s/g, "").replace(",", ".")); return n > 0 ? Math.round(n * 100) / 100 : 0; };
const enStock = (t) => /^(1|true|yes|oui|in ?stock|en stock|disponible|available)$/i.test(String(t ?? "").trim());
// Adresse de la page chez le marchand : le paramètre url du lien de suivi Effinity (le lien affilié est refait par config/merchants.mjs).
const page = (lien) => { try { const u = new URL(lien); return u.hostname.endsWith("effiliation.com") ? u.searchParams.get("url") || "" : lien; } catch { return ""; } };
const code = (e) => (e && /^\d{8,14}$/.test(e) ? e.replace(/^0+/, "") : null);
const point = (h, p, n) => (h.at(-1)?.[1] === p ? h : [...h.filter(([d]) => d !== today), [today, p]].slice(-n));
// Même modèle en plusieurs coloris : même début de nom.
const modele = (nom) => slugify(nom).slice(0, 60);

// 1. Flux à lire.
let flux = [];
if (FICHIER) flux = [{ marchand: process.env.EFFINITY_MARCHAND || "costway", nom: path.basename(FICHIER), ouvrir: async () => createReadStream(FICHIER) }];
else {
  let t = "", etat = 0, liste = null;
  try { const r = await fetch(`https://apiv2.effiliation.com/apiv2/productfeeds.json?filter=mines&key=${encodeURIComponent(CLE)}`, { signal: AbortSignal.timeout(60000) }); etat = r.status; t = await r.text(); } catch (e) { t = e.message; }
  try { liste = JSON.parse(t).feeds; } catch { /* refus (« too many request ») ou panne : texte brut */ }
  if (!Array.isArray(liste)) { console.log(`::warning::[effinity] liste des flux indisponible (${etat}) : ${masquer(t).slice(0, 200)}`); process.exit(0); }
  for (const f of liste) {
    const m = MERCHANTS.find((x) => x.effinity && String(x.effinity) === String(f.id_affilieur) && !x.disabled);
    if (!m) { console.log(`[effinity] flux sans marchand : « ${f.nomprogramme} » (annonceur ${f.id_affilieur}, ${f.url_affilieur}) — à ajouter dans config/merchants.mjs et config/effinity.mjs`); continue; }
    if (!/^https:\/\//.test(f.code ?? "")) { console.log(`[effinity] ${m.id} : flux sans adresse`); continue; }
    if (m.affiliate("https://exemple.fr/p").indexOf(`id_compteur=${f.id_compteur}&`) < 0) console.log(`[effinity] ${m.id} : le lien de suivi du flux (compteur ${f.id_compteur}) diffère de celui de config/merchants.mjs`);
    flux.push({ marchand: m.id, nom: f.nomprogramme, ouvrir: async () => {
      const x = await fetch(f.code, { signal: AbortSignal.timeout(8 * 60000) });
      if (!x.ok || !x.body) throw new Error(`flux refusé (${x.status}) ${masquer(await x.text().catch(() => "")).slice(0, 200)}`);
      return Readable.fromWeb(x.body);
    } });
  }
}

const { P: TOUT, garder, fermer, n, db, trouver } = await ouvrir(flux.map((f) => f.marchand));
const RANG = Object.fromEntries(CATEGORIES.map((c) => [c.slug, c]));
// Description du produit (colonne description du flux, lue jusqu'ici puis jetée) : champ « a » de data/specs/NN.json pour les codes-barres
// des fiches du marchand, si aucun autre magasin n'en a déjà donné une (src/lib/specs.ts la montre quand bol n'en a pas).
const descs = new Map(), texte = (t) => String(t ?? "").replace(/<br\s*\/?>|<\/p>|<\/li>/gi, "\n").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").trim().slice(0, 1500);
let lus = 0;
for (const f of flux) {
  const m = MERCHANTS.find((x) => x.id === f.marchand), conf = EFFINITY[m.id];
  if (!conf) { console.log(`[effinity] ${m.id} : pas de règles dans config/effinity.mjs, prix des fiches existantes seulement`); }
  const marque = new RegExp(`^${(m.name).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*`, "i");
  const vus = new Set(), candidats = {}; let produits = 0, prixDuJour = 0, offres = 0, ecartes = 0, debut = Date.now();
  try {
    for await (const x of lignes(await f.ouvrir())) {
      const ref = String(x.id ?? "").trim(); if (!ref || vus.has(ref)) continue; // le flux répète chaque produit (une ligne par pays livré)
      vus.add(ref); produits++;
      const p = prix(x.price), stock = enStock(x.availability), url = page(x.link ?? ""), id = `${m.id}-${slugify(ref)}`;
      { const d = texte(x.description), e = /^\d{8,14}$/.test(x.gtin ?? "") ? x.gtin : null; if (e && d.length >= 40) descs.set(e, d); }
      if (!p || !m.productUrl.test(url)) { ecartes++; continue; }
      const rec = TOUT.get(id);
      // 2. Fiche suivie : prix du jour.
      if (rec) { if (rec.history.at(-1)?.d === today && rec.history.at(-1).p === p && rec.history.at(-1).s === (stock ? 1 : 0)) continue; if (noter(rec, { price: p, inStock: stock })) prixDuJour++; rec.url = url; await fs.writeFile(path.join(DIR, `${id}.json`), JSON.stringify(rec)); continue; }
      // 3. Même code-barres sur la fiche d'un autre marchand : une offre de cette fiche.
      const ean = /^\d{8,14}$/.test(x.gtin ?? "") ? x.gtin : null, autre = ean && (trouver(m.id, ean) ?? trouver(m.id, code(ean)));
      if (autre && autre !== id && TOUT.get(autre)?.merchant !== m.id) { const l = (db.offers[autre] ||= {}), o = l[m.id]; l[m.id] = { u: url, p, s: stock ? 1 : 0, d: today, h: point(o?.h ?? [], p, 120) }; offres++; continue; }
      if (!conf || !stock || !x.image_link || autre) continue;
      // 4. Candidat à une nouvelle fiche : la première règle qui convient donne le rayon.
      const nom = String(x.title ?? "").replace(marque, "").replace(/\s+/g, " ").trim(), chemin = [x.category, x.category_level2, x.category_level3].map((c) => c ?? "").join(" > ");
      const g = nom && conf.regles.find((r) => (!r.cat || r.cat.test(chemin)) && r.nom.test(nom) && !r.exclut?.test(nom)); if (!g) continue;
      const c = RANG[g.rayon]; if (!c || p < c.minPrice) continue;
      // Garde-fou : le classement par mots-clés du site range ce produit ailleurs (bureau « d'ordinateur » en écrans…) : pas de fiche.
      const k = categorize(`${slugify(nom)} ${url}`, p); if (k && k !== g.rayon) continue;
      const remise = prix(x.price_norebate) > p ? 1 - p / prix(x.price_norebate) : 0;
      (candidats[g.rayon] ||= []).push({ id, name: nom, brand: m.name, image: x.image_link, gtin: ean, url, price: p, inStock: true, remise, modele: modele(nom), max: g.max });
    }
  } catch (e) { console.log(`::warning::[effinity] ${m.id} : lecture interrompue après ${produits} produits (${masquer(e.message)})`); continue; }
  lus++;
  // Nouvelles fiches : un rayon à tour de rôle, d'abord les produits en promotion ; un modèle déjà suivi (même nom, autre coloris) n'en a pas une deuxième.
  let crees = 0; const parRayon = {}, faits = new Set(), parModele = {};
  const vifs = [...TOUT.values()].filter((r) => r.merchant === m.id && Date.now() - Date.parse(r.lastSeen) < 10 * 864e5);
  for (const r of vifs) { parRayon[r.category] = (parRayon[r.category] ?? 0) + 1; faits.add(modele(r.name)); }
  if (conf) {
    for (const l of Object.values(candidats)) l.sort((a, b) => b.remise - a.remise || a.price - b.price || a.id.localeCompare(b.id));
    for (let tour = true; tour && vifs.length + crees < conf.fiches;) {
      tour = false;
      for (const [k, l] of Object.entries(candidats)) {
        if (vifs.length + crees >= conf.fiches) break;
        while (l.length && faits.has(l[0].modele)) l.shift();
        if (!l.length || (parRayon[k] ?? 0) >= (l[0].max ?? conf.parRayon)) continue;
        const x = l.shift(), avant = n.neufs; tour = true; faits.add(x.modele);
        await garder(x, m.id, k); if (n.neufs === avant) continue;
        crees++; parRayon[k] = (parRayon[k] ?? 0) + 1; parModele[k] = (parModele[k] ?? 0) + 1;
      }
    }
  }
  console.log(`[effinity] ${m.id} (${f.nom}) : ${produits} produits lus en ${Math.round((Date.now() - debut) / 1000)} s, ${prixDuJour} prix du jour, ${offres} prix sur d'autres fiches, ${ecartes} écartés (sans prix ou autre site), ${crees} nouvelles fiches${crees ? ` (${Object.entries(parModele).map(([k, v]) => `${k} ${v}`).join(", ")})` : ""} ; ${vifs.length + crees} fiches relevées`);
}
await fermer();
{
  const paquets = new Map(); let n = 0;
  for (const r of TOUT.values()) {
    const d = r.gtin && flux.some((f) => f.marchand === r.merchant) ? descs.get(r.gtin) : null, e = String(r.gtin ?? "").replace(/\D/g, "").padStart(13, "0");
    if (!d || !/^\d{13}$/.test(e)) continue;
    const k = e.slice(-2); if (!paquets.has(k)) paquets.set(k, await json(path.join(DATA, "specs", `${k}.json`), {}));
    const db = paquets.get(k); if (db[e]?.a) continue; db[e] = { ...db[e], a: d }; n++;
  }
  if (n) { await fs.mkdir(path.join(DATA, "specs"), { recursive: true });
    for (const [k, db] of paquets) await fs.writeFile(path.join(DATA, "specs", `${k}.json`), `{\n${Object.entries(db).sort(([a], [b]) => a.localeCompare(b)).map(([e, x]) => `${JSON.stringify(e)}:${JSON.stringify(x)}`).join(",\n")}\n}\n`); }
  console.log(`[effinity] ${n} descriptions ajoutées aux fiches techniques`);
}
// Heure de lecture (EFFINITY_SI_ABSENT : un passage par jour) ; un essai sur fichier ne compte pas.
if (lus && !FICHIER) { const m2 = await json(MF, {}); m2.flux = { ...m2.flux, effinity: new Date().toISOString() }; await fs.writeFile(MF, JSON.stringify(m2, null, 1)); }
