// Moteur de la recherche du site : le même pour le champ de l'en-tête, la page /produits/ et la mesure (scripts/audit-recherche.mjs).
// Demande lue dans l'ordre : code-barres ou référence, budget, rayon désigné (config/mots-recherche.mjs), puis mots du nom, de la marque et du rayon.
import { near, plain, query, score, voisin, words } from "./search";
import { long, photo, type Codes, type Compact } from "./index-recherche";
import { typeDe } from "../../config/types-produit.mjs";
import { FAIBLES, MODELES, MOTS_RAYON, VOISINS, budget } from "../../config/mots-recherche.mjs";
export type Item = { slug: string; name: string; price: string; cat: string; type: string; c: string; stock: boolean; sur?: boolean; img: string; via: string; p: number; b: string; d: number; g?: string; gb?: string };
export type Page = { href: string; label: string; keys: string };
export type Db = { items: Item[]; pages: Page[]; v: string };
export type Ligne = Item & { n: number };
// Une ligne par modèle : la première version rencontrée, avec le nombre de versions de la liste.
// Par défaut la version en stock la moins chère représente le modèle ; « premier » garde celle que le tri a placée en tête.
export function parModele(l: Item[], premier = false): Ligne[] {
  const m = new Map<string, Ligne>(), c = (i: Item) => (i.stock ? 0 : 1e6) + (i.sur ? 0 : 5e5) + i.p; // « dès » d'un modèle : une offre suivie (lib/prix-fiable) passe avant une annonce isolée moins chère, comme sur sa page
  for (const i of l) { const k = i.g ?? i.slug, x = m.get(k); if (!x) m.set(k, { ...i, n: 1 }); else if (!premier && c(i) < c(x)) m.set(k, { ...i, n: x.n + 1 }); else x.n++; }
  return [...m.values()];
}
// Résultats de la recherche : deux fiches au même nom affiché (le même produit suivi chez deux magasins, sans groupe de versions) ne se distinguaient
// que par leur prix. Une seule ligne par nom, à la place de la première : celle en stock la moins chère.
export function sansDoublons<T extends Ligne>(l: T[]): T[] {
  const m = new Map<string, T>(), c = (i: T) => (i.stock ? 0 : 1e6) + (i.sur ? 0 : 5e5) + i.p;
  for (const i of l) { const k = (i.n > 1 ? i.gb ?? i.name : i.name).toLowerCase(), x = m.get(k); if (!x || c(i) < c(x)) m.set(k, i); }
  return [...m.values()];
}
// Un seul formateur pour toutes les lignes : toLocaleString en recrée un par prix (près d'une demi-seconde pour l'index entier).
const EUR = new Intl.NumberFormat("fr-BE", { style: "currency", currency: "EUR" });
export const ouvrirIndex = (c: Compact): Db => ({ v: c.v, pages: c.pages, items: c.lignes.map(([name, s, p, r, st, i, via, b, d, g, gb]) => ({ name, slug: long(name, s), p, price: EUR.format(p), cat: c.rayons[r], type: typeDe(gb ?? name, c.slugs[r]), c: c.slugs[r], stock: st >= 1, sur: st === 2, img: photo(i), via, b: c.marques[b], d, g, gb })) });
// Chaque mot du catalogue porte un numéro : une demande est comparée une fois à chaque mot différent, pas à chaque mot de chaque fiche.
// noms[k] : numéros des mots de la fiche k, le nom d'abord (nom[k] mots), puis la marque et le rayon.
export type Prepare = { voc: string[]; noms: Int32Array[]; nom: Uint16Array; vus: Int32Array; pages: string[][] };
const faits = new WeakMap<Db, Prepare>();
export function preparer(db: Db): Prepare {
  const fait = faits.get(db); if (fait) return fait;
  const num = new Map<string, number>(), voc: string[] = [], memo = new Map<string, string[]>(), vus: number[] = [];
  const mots = (t: string) => { let w = memo.get(t); if (!w) memo.set(t, w = words(t)); return w; };
  const nom = new Uint16Array(db.items.length), noms = db.items.map((i, k) => { const w = words(i.name); nom[k] = w.length;
    const l = Int32Array.from([...w, ...mots(i.b), ...mots(i.cat)], (x) => { let n = num.get(x); if (n === undefined) { num.set(x, n = voc.length); voc.push(x); vus.push(0); } return n; });
    for (const n of new Set(l)) vus[n]++; return l; });
  const r = { voc, noms, nom, vus: Int32Array.from(vus), pages: db.pages.map((p) => words(p.keys)) }; faits.set(db, r); return r;
}
const CHIFFRES = /^\d+$/, COTE = /^(?:cm|mm)$/;
// Force du lien entre un mot demandé et chaque mot du catalogue : identique 10, début 6, contenu 3, faute de frappe 1.
function forces(w: string, voc: string[], dernier: boolean, fautes: boolean) {
  const f = new Uint8Array(voc.length), n = CHIFFRES.test(w), m = w.length > 6 ? 2 : 1;
  for (let i = 0; i < voc.length; i++) { const h = voc[i];
    if (h === w) f[i] = 10; else if (n) { if (dernier && h.startsWith(w)) f[i] = 2; }
    else if (w.length > 1 && h.startsWith(w)) f[i] = 6;
    else if (w.length > 3) { if (h.includes(w)) f[i] = 3; else if (fautes && h.length > 3 && !CHIFFRES.test(h) && (near(w, h, m) || (h.length > w.length && near(w, h.slice(0, w.length), 1)))) f[i] = 1; } }
  return f;
}
// Codes-barres et références du fabricant (/api/codes.json), chargés seulement quand la demande y ressemble.
export type Repertoire = { ean: Map<string, number[]>; ref: Map<string, number[]> };
const code = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/[^A-Z0-9]/g, "");
export function ouvrirCodes(c: Codes, db: Db): Repertoire | null {
  if (c.v !== db.v) return null; // une publication vient de passer entre les deux fichiers : sans les codes plutôt qu'un mauvais produit
  const ean = new Map<string, number[]>(), ref = new Map<string, number[]>(), met = (m: Map<string, number[]>, k: string, i: number) => { const l = m.get(k); if (l) l.push(i); else m.set(k, [i]); };
  c.eans.split(",").forEach((e, i) => { if (e) met(ean, e, i); }); c.refs.split("|").forEach((r, i) => { if (r) met(ref, code(r), i); });
  return { ean, ref };
}
const MARQUE_PAGE = /\/marque\//;
const RAYON_PAGE = /\/meilleur-moment-pour-acheter\//;
const estEan = (q: string) => /^[\d\s.-]{8,20}$/.test(q.trim()) && /^\d{8,14}$/.test(code(q));
// Une référence mêle lettres et chiffres (« SM-S948B ») ou n'est qu'une longue suite de chiffres.
const jetons = (q: string) => [q, ...q.split(/\s+/)].map(code).filter((x, i, l) => l.indexOf(x) === i && x.length >= 5 && /\d/.test(x) && (/[A-Z]/.test(x) || x.length >= 6));
const ressembleCode = (q: string) => estEan(q) || jetons(q).length > 0;
// Un mot à lui seul en forme de code (« SM-S948B »), pas « iphone 17 » ni un budget.
const motCode = (q: string) => estEan(q) || q.split(/\s+/).some((x) => jetons(x).length > 0);
export function parCode(q: string, r: Repertoire): number[] {
  if (estEan(q)) { const l = r.ean.get(code(q).replace(/^0+/, "")); if (l) return l; }
  for (const j of jetons(q)) { const l = r.ref.get(j); if (l) return l; }
  // Référence tapée sans sa fin (couleur ou pays) : « SM-S948B » pour « SM-S948BZWGEUB ».
  for (const j of jetons(q)) if (/[A-Z]/.test(j) && j.length >= 6 && !q.trim().includes(" ")) { const l: number[] = []; for (const [k, v] of r.ref) if (k.startsWith(j)) l.push(...v); if (l.length) return l; }
  return [];
}
// Rayons désignés par la demande : l'expression la plus longue l'emporte ; à longueur égale, tous comptent.
function rayons(q: string) {
  // « un écran pour le bureau » : « bureau » seul dit l'usage, pas le rayon, dès qu'un autre type est nommé.
  let t = "", l: string[] = [], long = 0; for (const [s, re] of MOTS_RAYON) { const m = q.match(re)?.[0]; if (!m) continue; const n = FAIBLES.test(m) ? 1 : m.length; if (n < long) continue; if (n > long) { long = n; t = m; l = []; } l.push(s); }
  if (!l.length) for (const [s, re] of MODELES) if (re.test(q)) l.push(s);
  return { texte: t, slugs: l };
}
export type Resultat = { list: Ligne[]; tous: Item[]; exact: boolean; pages: Page[]; code: boolean; min: number; max: number; attendCodes: boolean }; // attendCodes : les codes changeraient la réponse, les charger
export function chercher(demande: string, db: Db, p: Prepare, codes: Repertoire | null = null): Resultat {
  const b = budget(demande), vide: Resultat = { list: [], tous: [], exact: true, pages: [], code: false, min: b.min, max: b.max, attendCodes: false };
  const libre = ressembleCode(demande), w = query(b.q);
  if (codes && libre) { const l = parCode(demande, codes).map((i) => db.items[i]).filter(Boolean);
    // Code-barres : réponse unique. Référence : elle passe devant les noms qui la contiennent.
    if (l.length) { const s = new Set(l), suite = estEan(demande) ? [] : noms(b.q, w, db, p, 0, 0).list.slice(0, 200).filter((i) => !s.has(i)); return { ...vide, list: lignes([...l.toSorted((x, y) => Number(y.stock) - Number(x.stock)), ...suite], w, true), tous: [...l, ...suite], code: true }; } }
  if (!w.length) return vide;
  if (estEan(demande)) return { ...vide, exact: false, attendCodes: !codes }; // code inconnu : rien, plutôt que des produits dont un nombre ressemble
  const r = noms(b.q, w, db, p, b.min, b.max), fort = w.filter((x) => !FAIBLES.test(x));
  // Page du rayon désigné d'abord (« frigo » : les réfrigérateurs) ; une marque au nom voisin (Frigidaire) ne prend pas sa place.
  const ra = rayons(plain(b.q)), duRayon = ra.texte ? ra.slugs.flatMap((s) => db.pages.filter((g) => RAYON_PAGE.test(g.href) && g.href.endsWith(`/${s}/`))) : [];
  const pages = r.exact ? [...duRayon, ...db.pages.map((g, i) => ({ g, s: score(fort.length ? fort : w, p.pages[i], !duRayon.length), n: p.pages[i].length })).filter((x) => x.s > 0).sort((x, y) => y.s - x.s || x.n - y.n).filter((x) => !duRayon.includes(x.g) && (!duRayon.length || !MARQUE_PAGE.test(x.g.href) || fort.some((y) => words(x.g.keys).includes(y)))).map((x) => x.g)].slice(0, 3) : [];
  return { ...vide, list: lignes(r.list, w), tous: r.list, exact: r.exact, pages, attendCodes: !codes && libre && (!r.exact || motCode(demande)) };
}
function lignes(l: Item[], w: string[], code = false): Ligne[] {
  const m = parModele(l, code); if (code) return m;
  // Le modèle demandé, toutes versions confondues (« Apple iPhone 17, 11 versions »), passe devant ses versions seules.
  const vise = (i: Ligne) => { if (i.n < 2 || !i.gb) return 1; const g = words(i.gb); return g.length <= w.length + 1 && w.every((x) => g.includes(x)) ? 0 : 1; };
  return sansDoublons(m.map((i) => ({ i, v: vise(i) })).sort((x, y) => x.v - y.v).map((x) => x.i));
}
function noms(q: string, tousMots: string[], db: Db, p: Prepare, min: number, max: number): { list: Item[]; exact: boolean } {
  const { voc, noms: fiches, nom, vus } = p, total = db.items.length, r = rayons(plain(q)), vise = new Set(r.slugs);
  const dansRayon = new Set(r.texte ? query(r.texte) : []), fort = tousMots.filter((x) => !FAIBLES.test(x) || dansRayon.has(x)), w = fort.length ? fort : tousMots, doux = fort.length ? tousMots.filter((x) => FAIBLES.test(x) && !dansRayon.has(x)) : [];
  // Mots que le rayon désigné satisfait à lui seul (« machine à laver » pour tout lave-linge, même si son nom ne le dit pas).
  const acquis = w.map((x) => dansRayon.has(x)), // « iphone 17 » : le nombre suit un mot ; une fiche où ce mot est suivi d'un autre nombre (« iPhone 13 Pro Max 17, 128Go ») est un autre modèle.
    suite = w.map((x, i) => CHIFFRES.test(x) && i > 0 && !CHIFFRES.test(w[i - 1]) ? w[i - 1] : ""), autreNumero = (l: Int32Array, fin: number, mot: string, n: string) => {
      let autre = false; for (let i = 0; i + 1 < fin; i++) if (voc[l[i]] === mot && CHIFFRES.test(voc[l[i + 1]])) { autre = true; for (let y = i + 1; y < fin && CHIFFRES.test(voc[l[y]]); y++) if (voc[l[y]] === n) return false; } return autre; }, nombre = w.map((x, i) => CHIFFRES.test(x) && !COTE.test(w[i + 1] ?? ""));
  const essai = (fautes: boolean) => {
    const f = w.map((x, i) => forces(x, voc, i === w.length - 1, fautes)), fd = doux.map((x) => forces(x, voc, false, false));
    // Rareté de chaque mot : un mot que tout le catalogue porte ne suffit pas à rapprocher un produit.
    const poids = f.map((t) => { let n = 0; for (let i = 0; i < t.length; i++) if (t[i]) n += vus[i]; return Math.log((total + 1) / (Math.min(n, total) + 1)) + 0.1; }), somme = poids.reduce((a, x) => a + x, 0), connus = f.filter((t) => t.some((v) => v > 0)).length;
    const plein: { x: Item; s: number; m: boolean }[] = [], proche: { x: Item; s: number }[] = [];
    for (let k = 0; k < total; k++) { const x = db.items[k]; if (max && (!x.stock || x.p > max) || min && x.p < min) continue;
      const l = fiches[k], chez = vise.has(x.c); let s = 0, pris = 0, tenus = 0, duRayon = false, mesure = false;
      for (let j = 0; j < w.length; j++) { let g = 0, vrai = false; const t = f[j]; for (let i = 0; i < l.length; i++) { const v = t[l[i]]; if (v) { if (!nombre[j] || i + 1 >= nom[k] || !COTE.test(voc[l[i + 1]])) vrai = true; const y = v + (i < nom[k] ? Math.max(0, 4 - i) : 0); if (y > g) g = y; } }
        if (g && !vrai || g && suite[j] && autreNumero(l, nom[k], suite[j], w[j])) mesure = true; if (chez && acquis[j]) { duRayon = true; if (g < 12) g = 12; } if (g) { s += g; pris += poids[j]; tenus++; } }
      if (!tenus) continue; if (tenus < w.length && plein.length) continue;
      let plus = (x.stock ? 3 : 0) + (x.sur ? 1 : 0) + (chez ? 6 : 0) - nom[k] * 0.05; for (const t of fd) for (let i = 0; i < l.length; i++) if (t[l[i]] >= 6) { plus += 2; break; }
      if (tenus === w.length) plein.push({ x, m: mesure, s: s / w.length + plus - (w.some((y) => CHIFFRES.test(y)) ? 4 * voisin(w, Array.from(l.subarray(0, nom[k]), (i) => voc[i])) : 0) });
      // Les plus proches : le rayon demandé d'abord ; ailleurs, au moins la moitié de ce qui est demandé, mots inconnus du catalogue mis à part
      // (« iphone reconditionné » montre les iPhone).
      else if (duRayon || pris >= somme * 0.5 || (connus && tenus === connus)) proche.push({ x, s: 20 * pris / somme + s / w.length + plus + (duRayon ? 20 : 0) }); }
    // « iphone 17 » n'est pas un iPhone 13 de « 17 cm » : un nombre lu seulement comme une cote ne compte que si rien d'autre ne répond.
    const justes = plein.filter((x) => !x.m);
    return { plein: justes.length ? justes : plein, proche };
  };
  const trie = (l: { x: Item; s: number }[]) => l.sort((x, y) => y.s - x.s).map((x) => x.x);
  const a = essai(false); if (a.plein.length) return { list: trie(a.plein), exact: true };
  const v = VOISINS.filter(([, re]) => re.test(plain(q))).map(([s]) => s); if (v.length) { const l = db.items.filter((i) => v.includes(i.c) && (!max || i.p <= max)); if (l.length) return { list: l.toSorted((x, y) => Number(y.stock) - Number(x.stock)), exact: false }; }
  const c = essai(true); if (c.plein.length) return { list: trie(c.plein), exact: true };
  return { list: trie(c.proche).slice(0, 400), exact: false };
}
