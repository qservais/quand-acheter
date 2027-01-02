// Ce que devient une ligne du catalogue belge (catalogue.json) : un état et un seul, et le rayon de la future fiche.
// Une seule règle pour les relevés (scripts/bol-flux-appliquer.mjs, qui crée les fiches) et pour l'audit (scripts/audit-catalogue.mjs, qui compte
// les pertes) : un chiffre de l'audit ne peut pas décrire autre chose que ce que fait l'importation. Aucune lecture ni écriture ici.
import { idOf, slugify } from "./collect.mjs";
import { code } from "./garder.mjs";
import { codeProduit } from "./codes.mjs";
import { CATEGORIES, PATISSIER, categorize } from "../config/categories.mjs";
import { CATEGORIES_FLUX, LOT_FLUX, MIXTES_FLUX, NOM_FICHE, RAYONS_SURS } from "../config/categories-flux.mjs";
import { RAYONS_BOL } from "../config/bol.mjs";
import { RANGEMENT } from "../config/rangement.mjs";
import { ADRESSES_MIXTES, adresse, rayonAdresse } from "../config/listes.mjs";
const MIN = Object.fromEntries(CATEGORIES.map((c) => [c.slug, c.minPrice ?? 0]));
// États possibles, dans l'ordre où ils sont testés. « Voulu » : la ligne n'a pas à devenir une fiche.
export const ETATS = {
  "non-branche": "marchand non branché", adresse: "lien qui n'est pas une fiche produit", prix: "sans prix", "code-barres": "code-barres absent ou impossible",
  fiche: "a sa fiche", offre: "prix comparé sur la fiche d'un autre magasin", "autre-version": "même code-barres que la fiche, mais le nom dit une autre version", "sans-creation": "marchand comparé seulement (choix)",
  rupture: "pas en stock", "sans-photo": "sans nom ou sans photo", accessoire: "accessoire", "hors-rayon": "rayon absent du site", "rayon-refuse": "rayon fermé à ce marchand (choix)",
  "prix-minimum": "sous le prix minimum du rayon", lot: "lot, ensemble ou nom inutilisable", set: "set LEGO déjà suivi sous son numéro", rejet: "adresse refusée par le relevé des pages", candidat: "attend sa fiche",
};
export const VOULUS = new Set(["non-branche", "fiche", "offre", "sans-creation", "rupture", "accessoire", "hors-rayon", "rayon-refuse", "lot", "set"]);
// Rayon : la catégorie du marchand d'abord (sûr), le nom seulement quand elle manque ou couvre deux rayons. Jusqu'au 1/01/2027 le nom passait devant :
// 11 claviers et 6 étuis d'iPad étaient rangés dans les tablettes, et 780 produits Vanden Borre au rayon connu étaient perdus parce que leur nom ne disait rien.
export function ranger(m, nom, url, catFlux, p) {
  const parNom = () => categorize(`${slugify(nom)} ${url}`, p) ?? undefined;
  if (m.id === "vandenborre") {
    const k = rayonAdresse(url); if (k === null) return { etat: "accessoire" };
    if (ADRESSES_MIXTES.has(adresse(url))) { const n = parNom() ?? k ?? (adresse(url) === "tous-les-robot-de-cuisine" ? (PATISSIER.test(nom) ? "robots-patissiers" : "robots-cuisine") : undefined); return n ? { k: n, sur: n === k } : { etat: "hors-rayon" }; }
    return k ? { k, sur: true } : { etat: "hors-rayon" };
  }
  const table = CATEGORIES_FLUX[m.id];
  if (table && catFlux) {
    const k = table[catFlux]; if (!k) return { etat: "hors-rayon" };
    return { k: MIXTES_FLUX[m.id]?.has(catFlux) ? parNom() ?? k : k, sur: true };
  }
  const s = RAYONS_SURS[m.id], regles = [s?.cats[catFlux] ?? []].flatMap((x) => Array.isArray(x[0]) ? x : x.length ? [x] : []);
  const [sr] = regles.find(([k, dit]) => dit.test(nom) && (k === "consoles" || !RAYONS_BOL[k]?.exclut?.test(nom))) ?? []; if (regles.length) return sr ? { k: sr, sur: true } : { etat: "hors-rayon" };
  if (s?.parCategorie) return { etat: "hors-rayon" };
  const k = parNom(); return k && !s?.fermes.has(k) ? { k, sur: false } : { etat: "hors-rayon" };
}
// « 12Go + 512Go » et « Wi-Fi + 5G » décrivent un produit, pas un lot.
const SANS_PLUS = (nom) => nom.replace(/(\d+ ?(?:go|gb|to|tb)) ?\+ ?(?=\d)/gi, "$1/").replace(/(wi-?fi) ?\+ ?(?=(?:[45]g|cell|lte))/gi, "$1 ");
const PLUS = / \+ /, SET = /\bset\b/i, SETS = new Set(["poeles-casseroles", "claviers-souris", "cartouches-encre", "sacs-aspirateur", "filtres-a-eau"]);
const BUREAU = /omnidesk|\bomen \d+l\b|desktop|mini ?pc|\bpc de bureau/i, OPTIQUE = /objectif|\d+ ?mm f\//i;
// Pièce vendue dans la même page du marchand que le produit (socle et câble d'alarme, plaques d'un gril).
const PIECE = /^accessoire|accessoire$|mounting base|\bac (cable|connector)|solar panel/i;
export function estLot(nom0, k, sur) {
  const nom = SANS_PLUS(nom0);
  if (PLUS.test(nom) || LOT_FLUX.test(nom)) return true;
  if (SET.test(nom) && !SETS.has(k)) return true;
  if (BUREAU.test(nom) && k !== "pc-bureau" && !sur) return true;
  return OPTIQUE.test(nom) && k !== "objectifs" && !(sur && k !== "appareils-photo");
}
// Caractéristiques lues dans deux noms d'un même code-barres ; null si rien ne se contredit. Écart de 3 % permis (« 258 Go » pour 256, 1 To pour 1 024 Go).
const go = (s) => [...s.matchAll(/(?<![\d.,])(\d+(?:[.,]\d+)?) ?(go|gb|to|tb)\b/gi)].map((x) => parseFloat(x[1].replace(",", ".")) * (/^t/i.test(x[2]) ? 1000 : 1)).filter((x) => x >= 32);
const pouces = (s) => [...s.matchAll(/(?<![\d.,])(\d{2,3}) ?(?:pouces?\b|inch\b|"|”|'')/gi)].map((x) => +x[1]);
const encre = (s) => /\bHP\b/.test(s) && /cartouche|encre/i.test(s) ? [...s.matchAll(/\b(\d{3})(?= ?(?:XL)?\b)/g)].map((x) => +x[1]) : [];
export function contredit(a, b) {
  for (const [nom, f] of [["stockage", go], ["écran", pouces], ["cartouche", encre]]) { const x = f(a), y = f(b); if (x.length && y.length && !x.some((v) => y.some((w) => Math.abs(v - w) <= (f === encre ? 0 : 0.03) * Math.max(v, w)))) return `${nom} ${x.join("+")} / ${y.join("+")}`; }
  return null;
}
// Le flux LG écrit 329 000 € pour un micro-ondes : aucun produit du site ne coûte autant.
const PRIX_FOU = 50000;
const numeroSet = (nom) => { const n = new Set(String(nom ?? "").match(/\b\d{5}\b/g)); return n.size === 1 ? [...n][0] : undefined; }, SETS_LUS = new WeakMap();
const setsSansCode = (fiches) => { if (!SETS_LUS.has(fiches)) SETS_LUS.set(fiches, new Map([...fiches.values()].filter((r) => r.category === "lego" && !r.gtin && numeroSet(r.name)).map((r) => [numeroSet(r.name), r.id]))); return SETS_LUS.get(fiches); };
// DreamLand met le numéro de set dans l'adresse (« /71418-lego-super-mario/01700503 »), et LEGO et Playmobil partagent des numéros : le dernier nombre de
// l'adresse, lui, est unique. Les 1 126 fiches nées le 2/01/2027 sous l'autre numéro le gardent (leur adresse est publiée).
const fin = (url) => /\/(\d{4,}(?:_\d+)?)\/?(?:[?#]|$)/.exec(url)?.[1];
const idUrl = (m, url, fiches) => { const id = idOf(m, url), f = m.id === "dreamland" && fin(url); return !f || fin(fiches.get(id)?.url ?? "") === f ? id : `${m.id}-${f.replace("_", "-")}`; };
/**
 * @param m marchand de config/merchants.mjs (undefined : flux non branché) ; ligne : [ean, nom, marque, prix, url, image, catégorie, stock]
 * @param ctx fiches : Map id -> fiche ; pris : Map code-barres sans zéros -> id de la fiche belge ; rejet : Set d'adresses
 * @returns {{etat: string, ean?: string | null, id?: string, rayon?: string, detail?: string, g13?: string}}
 */
export function trier(m, [brut, nom, , p, url, image, catFlux, stock], { fiches, pris, rejet }) {
  if (!m || m.requestOnly) return { etat: "non-branche" };
  if (!m.productUrl?.test(url)) return { etat: "adresse" };
  if (!(p > 0)) return { etat: "prix" };
  // Vanden Borre : ses adresses n'ont pas de numéro, fiche au code-barres (nom et code-barres).
  // LG et Acer : leurs adresses n'ont pas de numéro non plus (ficheParCode, config/merchants.mjs).
  const g13 = m.id === "vandenborre" || m.ficheParCode ? String(brut ?? "").padStart(13, "0") : undefined; if (g13 && !/^\d{8,13}$/.test(brut)) return { etat: "code-barres" };
  const ean = codeProduit(brut), id = g13 ? `${m.id}-${g13}` : idUrl(m, url, fiches);
  if (fiches.has(id)) return { etat: "fiche", id, g13, ean };
  const autre = ean && pris.get(code(ean)); if (autre) return { etat: contredit(fiches.get(autre)?.name ?? "", nom) ? "autre-version" : "offre", id, g13, ean, detail: autre };
  if (m.sansCreation && !m.creerDans) return { etat: "sans-creation" };
  if (!stock) return { etat: "rupture" };
  if (!nom || !image) return { etat: "sans-photo" };
  if (RANGEMENT[id] === null) return { etat: "accessoire", detail: "retiré (config/rangement.mjs)" };
  const r = ranger(m, nom, url, catFlux, p); if (r.etat) return r;
  const k = r.k;
  if (m.creerDans && !m.creerDans.test(k)) return { etat: "rayon-refuse", rayon: k };
  if (/reconditionn|refurbished/i.test(nom)) return { etat: "hors-rayon", rayon: k, detail: "reconditionné" };
  if (PIECE.test(nom)) return { etat: "accessoire", rayon: k };
  const propre = NOM_FICHE[m.id]?.(nom); if (propre === null) return { etat: "lot", rayon: k, detail: "nom étranger, lot ou sans modèle" };
  if (p >= PRIX_FOU) return { etat: "prix", rayon: k };
  if (p < (MIN[k] ?? 0)) return { etat: "prix-minimum", rayon: k };
  if (estLot(propre ?? nom, k, r.sur)) return { etat: "lot", rayon: k };
  // rejected.json : adresses que le relevé des pages n'a pas su ranger. Le marchand qui donne le rayon a le dernier mot.
  if (rejet.has(url) && !r.sur) return { etat: "rejet", rayon: k };
  // Set LEGO déjà suivi sur une fiche sans code-barres (Brickworld, reliée par son numéro) : pas de seconde fiche du même set.
  const set = k === "lego" && m.id === "dreamland" && setsSansCode(fiches).get(numeroSet(nom)); if (set) return { etat: "set", rayon: k, detail: set };
  return { etat: "candidat", id, g13, ean, rayon: k, nom: propre ?? nom };
}
