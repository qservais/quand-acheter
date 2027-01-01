// bol : rayons alimentés par le catalogue bol (config/bol.mjs). Les modèles prioritaires d'abord (un quart du budget au plus), puis
// les catégories bol les moins récemment lues, dans la limite d'un budget de pages par passage (BOL_PAGES), lues par notre /api/bol?rayon=…
// (identifiants bol côté Cloudflare, appels comptés).
// Un produit déjà suivi chez un autre marchand n'est pas recréé : bol s'ajoute à sa fiche (code-barres, sinon historique bol).
// Le nom néerlandais publié par bol sert à wanneerkopen.com.
import fs from "node:fs/promises";
import path from "node:path";
import { RAYONS_BOL, nomBol } from "../config/bol.mjs";
import { PRIORITAIRES } from "../config/bol-prioritaires.mjs";
import { JOYBUY } from "../config/bol-joybuy.mjs";
import { CATEGORIES } from "../config/categories.mjs";
import { pasNeuf, sameBol } from "./match-bol.mjs";
import { DATA, ouvrir, sleep, today } from "./garder.mjs";
import { ecrire, lire } from "./fichiers.mjs";
const BASE = process.env.BOL_URL || "https://quandacheter.com/api/bol", NL = path.join(DATA, "nl.json"), ETAT = path.join(DATA, "bol-rayons.json");
// BOL_RAYONS=dessertes,lego : seulement ces rayons (passage manuel, workflow bol-rayons.yml), lus même s'ils l'ont déjà été aujourd'hui.
const SEULS = new Set((process.env.BOL_RAYONS || "").split(",").map((x) => x.trim()).filter(Boolean));
const BUDGET = Number(process.env.BOL_PAGES || 160), min = Object.fromEntries(CATEGORIES.map((c) => [c.slug, c.minPrice]));
const chemin = (u) => u?.replace(/^https:\/\/www\.bol\.com\//, "");
// 503 de /api/bol : sa raison (limite d'appels, bol429, auth, indisponible), puis arrêt du passage.
const erreur = async (r) => (r.status === 503 ? ` (${(r.code = (await r.json().catch(() => null))?.erreur ?? "?")})` : "");
// Arrêt du passage : notre plafond, pause demandée par bol, jeton refusé, ou clé absente (204). « indisponible » : on passe à la suite.
const arreter = (r) => r.status === 204 || (r.status === 503 && r.code !== "indisponible");
// Nom néerlandais tiré de l'adresse ou du rayon (scripts/noms-bol.mjs) : remplacé dès que bol donne le titre officiel, l'adresse de la fiche ne change pas.
const derive = (e) => /^[anAN]$/.test(e[3] ?? ""), officiel = (e, nom, c) => e?.[2] ? [nom, c, e[2], "b"] : [nom, c];
async function main() {
  const { P, garder, fermer, n } = await ouvrir(["bol"]), db = await lire(NL, { rayons: {}, p: {} }), etat = await lire(ETAT, {}); db.p ??= {};
  // Noms des fiches des autres marchands, par rayon.
  const ailleurs = new Map(); for (const p of P.values()) if (p.merchant !== "bol") (ailleurs.get(p.category) ?? ailleurs.set(p.category, []).get(p.category)).push(p.name);
  const L = Object.entries(RAYONS_BOL).flatMap(([r, x]) => x.cats.map((c) => [r, c, x])).filter(([r, c]) => SEULS.size ? SEULS.has(r) : etat[`${r}|${c}`] !== today).sort(([a, b], [c, d]) => (etat[`${a}|${b}`] ?? "").localeCompare(etat[`${c}|${d}`] ?? ""));
  let pages = 0, noms = 0, lus = 0, doublons = 0, ecartes = 0, stop = false;
  // Console du jeu d'après la catégorie bol, quand le titre ne la donne pas (config plateformes).
  const avecPlateforme = (n, pl) => (n && pl && !/\b(ps5|playstation ?5|switch)\b/i.test(n) ? `${n}, ${pl}` : n);
  // Modèles prioritaires : cherchés par leur nom, une page par recherche, une fois par jour, avant les catégories, avec leur part du budget
  // (un quart au plus) ; la recherche la moins récemment faite d'abord.
  const mots = (q) => q.toLowerCase().split(/\s+/).filter(Boolean), tous = (t, q) => { const l = t.toLowerCase(); return mots(q).every((w) => l.includes(w)); };
  const PART = Math.min(PRIORITAIRES.length, Math.floor(BUDGET / 4)), Q = PRIORITAIRES.toSorted((a, b) => (etat[`${a.rayon}|q:${a.q}`] ?? "").localeCompare(etat[`${b.rayon}|q:${b.q}`] ?? ""));
  for (const { rayon: cat, q, max = 10 } of Q) {
    const cle = `${cat}|q:${q}`; if (stop || pages >= PART) break; if (SEULS.size && !SEULS.has(cat)) continue; if (!SEULS.size && etat[cle] === today) continue;
    const { exclut, min: plancher } = RAYONS_BOL[cat] ?? {}; let b = null; pages++;
    try { const r = await fetch(`${BASE}?rayon=${cat}&q=${encodeURIComponent(q)}&page=1`, { signal: AbortSignal.timeout(60000) }); if (r.status === 200) b = await r.json(); else { console.log(`[bol] ${cat} « ${q} » : ${r.status}${await erreur(r)}`); if (arreter(r)) { stop = true; break; } if (r.status === 503) etat[cle] = today; } } catch (e) { console.log(`[bol] ${cat} « ${q} » : ${e.message}`); }
    let gardes = 0;
    for (const x of b?.l ?? []) {
      if (gardes >= max) break;
      if (!tous(x.titre, q) || x.prix < (plancher ?? min[cat] ?? 0) || pasNeuf(x.titre, cat) || exclut?.test(x.titre)) { ecartes++; continue; }
      const id = `bol-${x.ean}`, name = nomBol(x.titre); if (!name) continue;
      if (!P.has(id) && ailleurs.get(cat)?.some((a) => sameBol(a, x.titre))) { doublons++; continue; }
      if (P.get(id)?.merchant === "bol" && P.get(id).category !== cat) { doublons++; continue; }
      gardes++; lus++;
      await garder({ id, name, brand: null, gtin: x.ean, image: x.image, url: x.url, price: x.prix, inStock: true }, "bol", cat);
      const c = chemin(x.urlNl), nn = x.titreNl && nomBol(x.titreNl);
      if (c && nn && P.get(id)?.merchant === "bol" && (!db.p[id] || derive(db.p[id]))) { db.p[id] = officiel(db.p[id], nn, c); noms++; }
    }
    console.log(`[bol] prioritaire ${cat} « ${q} » : ${gardes} gardés`);
    if (b) etat[cle] = today; await sleep(1500);
  }
  // Produits Joybuy sans fiche (config/bol-joybuy.mjs) : cherchés une seule fois chez bol par leur code-barres ; fiche créée seulement si bol le vend.
  // 25 recherches par jour au plus (tout le budget lors d'un passage manuel), avant les catégories.
  const sansZero = (e) => String(e).replace(/^0+/, ""), PARTJ = SEULS.size ? BUDGET : Math.min(25, Math.floor(BUDGET / 6));
  let faitesJ = 0;
  for (const { rayon: cat, q } of JOYBUY) {
    const cle = `${cat}|j:${q}`; if (stop || faitesJ >= PARTJ || pages >= BUDGET) break; if (SEULS.size && !SEULS.has(cat)) continue; if (etat[cle]) continue;
    const { exclut, min: plancher } = RAYONS_BOL[cat] ?? {}; let b = null, fini = false; pages++; faitesJ++;
    try { const r = await fetch(`${BASE}?rayon=${cat}&q=${encodeURIComponent(q)}&page=1`, { signal: AbortSignal.timeout(60000) }); if (r.status === 200) { b = await r.json(); fini = true; } else if (r.status === 404) fini = true; else { console.log(`[bol] joybuy ${q} : ${r.status}${await erreur(r)}`); if (r.status === 503 && r.code !== "indisponible") { stop = true; break; } } } catch (e) { console.log(`[bol] joybuy ${q} : ${e.message}`); }
    const x = (b?.l ?? []).find((y) => sansZero(y.ean) === sansZero(q));
    if (x && !(x.prix < (plancher ?? min[cat] ?? 0) || pasNeuf(x.titre, cat) || exclut?.test(x.titre))) {
      const id = `bol-${x.ean}`, name = nomBol(x.titre);
      if (name && !(P.get(id)?.merchant === "bol" && P.get(id).category !== cat)) {
        lus++; await garder({ id, name, brand: null, gtin: x.ean, image: x.image, url: x.url, price: x.prix, inStock: true }, "bol", cat);
        const c = chemin(x.urlNl), nn = x.titreNl && nomBol(x.titreNl);
        if (c && nn && P.get(id)?.merchant === "bol" && (!db.p[id] || derive(db.p[id]))) { db.p[id] = officiel(db.p[id], nn, c); noms++; }
        console.log(`[bol] joybuy ${cat} ${q} : fiche « ${name} »`);
      }
    }
    if (fini) etat[cle] = today; await sleep(1500);
  }
  // Catégories : le reste du budget.
  for (const [cat, bcat, { max, exclut, min: plancher, plateformes }] of L) {
    if (stop || pages >= BUDGET) break;
    let gardes = 0, complet = false;
    for (let page = 1; page <= 10 && gardes < max && pages < BUDGET; page++) {
      let b = null; pages++;
      try { const r = await fetch(`${BASE}?rayon=${cat}&cat=${bcat}&page=${page}`, { signal: AbortSignal.timeout(60000) }); if (r.status === 200) b = await r.json(); else { console.log(`[bol] ${cat} ${bcat} page ${page} : ${r.status}${await erreur(r)}`); if (arreter(r)) stop = true; else if (r.status === 503) etat[`${cat}|${bcat}`] = today; } } catch (e) { console.log(`[bol] ${cat} ${bcat} page ${page} : ${e}`); }
      if (!b?.l) break;
      for (const x of b.l) {
        if (gardes >= max) break;
        if (x.prix < (plancher ?? min[cat] ?? 0) || pasNeuf(x.titre, cat) || exclut?.test(x.titre)) { ecartes++; continue; }
        const id = `bol-${x.ean}`, name = avecPlateforme(nomBol(x.titre), plateformes?.[bcat]); if (!name) continue;
        // Même modèle déjà suivi ailleurs, sans code-barres commun : pas de seconde fiche.
        if (!P.has(id) && ailleurs.get(cat)?.some((a) => sameBol(a, x.titre))) { doublons++; continue; }
        // Produit présent dans deux catégories bol de rayons différents : sa fiche reste dans son premier rayon.
        if (P.get(id)?.merchant === "bol" && P.get(id).category !== cat) { doublons++; continue; }
        gardes++; lus++;
        await garder({ id, name, brand: null, gtin: x.ean, image: x.image, url: x.url, price: x.prix, inStock: true }, "bol", cat);
        // Nom néerlandais publié par bol, retenu une fois par fiche (repris s'il se réduisait aux cotes).
        const c = chemin(x.urlNl), nn = x.titreNl && avecPlateforme(nomBol(x.titreNl), plateformes?.[bcat]);
        if (c && nn && P.get(id)?.merchant === "bol" && (!db.p[id] || derive(db.p[id]) || (/^([^,]{0,14}, )?\d+(?:[.,]\d+)? x \d+/.test(db.p[id][0]) && db.p[id][0] !== nn))) { db.p[id] = officiel(db.p[id], nn, c); noms++; }
      }
      if (page >= b.pages) { complet = true; break; } await sleep(1500);
    }
    if (gardes >= max || complet) etat[`${cat}|${bcat}`] = today;
  }
  await fermer(); await fs.writeFile(ETAT, JSON.stringify(Object.fromEntries(Object.entries(etat).sort()), null, 0).replace(/,"/g, ',\n"') + "\n");
  if (noms) await ecrire(NL, JSON.stringify({ rayons: db.rayons, p: Object.fromEntries(Object.entries(db.p).sort(([a], [b]) => a.localeCompare(b))) }, null, 0).replace(/(\],|\{)"(?=[a-z]+-)/g, '$1\n"') + "\n");
  console.log(`[bol] ${pages} pages, ${lus} produits gardés, ${n.suivis} relevés dont ${n.neufs} nouveaux, ${n.compares} ajoutés à une fiche existante (code-barres), ${doublons} déjà suivis ailleurs, ${ecartes} écartés, ${noms} noms néerlandais${stop ? ", arrêt (bol indisponible ou limite)" : ""}`);
}
if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) main().catch((x) => { console.error(x); process.exit(1); });
