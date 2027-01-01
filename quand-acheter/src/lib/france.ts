// Section France (quandacheter.com/fr/) : dates françaises et correspondance des adresses avec le site belge.
// Pas de texte affiché ici : les textes sont dans src/app/fr/, que le site néerlandais ne reprend pas (scripts/nl.mjs).
import { category, live, navCategories, product } from "./data";
import { membresDans, ouverture, type Family } from "./families";
import { FAMILIES } from "../../config/families.mjs";
import { indexableFr, releveFr } from "./fiche-pays";
import { duels } from "./versus";
import { ouverteBe } from "./fiche-nl";
import fs from "node:fs";
import { PAS_EN_FRANCE } from "../../config/merchants.mjs";
import { GUIDES_FR, QA_FR } from "../../config/langues.mjs";
import { filleOuverteFr } from "./smartphones-silo";
import { indexee } from "./indexee";
const iso = (d: Date) => d.toISOString().slice(0, 10), at = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d));
const plus = (d: Date, j: number) => new Date(+d + j * 864e5);
import { mercredis, soldesFr } from "./soldes-fr";
export { soldesFr };
export const prochainsSoldesFr = (now = new Date()) => { const t = iso(now), y = now.getUTCFullYear(); return [...soldesFr(y), ...soldesFr(y + 1)].find((s) => s.to >= t)!; };
// Pâques (algorithme de Meeus), pour la Pentecôte.
const paques = (y: number) => { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return at(y, mo, da); };
// Fête des mères : dernier dimanche de mai, le premier de juin si c'est la Pentecôte. Fête des pères : 3e dimanche de juin.
export const feteDesMeres = (y: number) => { let d = at(y, 5, 31); while (d.getUTCDay() !== 0) d = plus(d, -1); return iso(+d === +plus(paques(y), 49) ? plus(d, 7) : d); };
export const feteDesPeres = (y: number) => { let d = at(y, 6, 1); while (d.getUTCDay() !== 0) d = plus(d, 1); return iso(plus(d, 14)); };
// French Days : dates fixées chaque année par les marchands. Éditions passées connues ; sinon une estimation (fin avril, septembre).
const FRENCH_DAYS: Record<number, { printemps: [string, string]; automne?: [string, string] }> = { 2026: { printemps: ["2026-04-29", "2026-05-05"], automne: ["2026-09-07", "2026-09-14"] } };
export function frenchDays(y: number) {
  const k = FRENCH_DAYS[y], dernierMercrediAvril = mercredis(y, 4).at(-1)!;
  return { printemps: k?.printemps ?? [iso(dernierMercrediAvril), iso(plus(dernierMercrediAvril, 6))] as [string, string], automne: k?.automne ?? null, estime: !k };
}
// Rayons qui ont leur page France : ceux du menu (assez de produits suivis pour connaître leurs bons mois).
export const rayonsFr = () => navCategories;
// Pages belges sans jumelle France ouverte aux moteurs : elles parlent des magasins ou des prix belges (noindex sur /fr/).
// Silo soldes : seules les dates (/soldes/dates/ <-> /fr/soldes/dates/) ont une jumelle ; rayons, magasins, période d’attente et vraies promos sont belges.
const BELGES = [/^\/magasin\//, /^\/black-friday\/[^/]+\/$/, /^\/quand-acheter\/mazout\/$/, /^\/quand-acheter\/apple\/$/, /^\/barometre\/$/, /^\/moins-cher\/$/, /^\/baisses\/$/, /^\/newsletter\/$/, /^\/mes-produits\/$/, /^\/soldes\/(?!dates\/$).+\/$/, (c: string) => { const g = /^\/guides\/([^/]+)\/$/.exec(c); return !!g && GUIDES_FR.has(g[1]); },
  // Silo électroménager : page d’entrée et filles en français de Belgique seulement (QA_FR, config/langues.mjs).
  (c: string) => { const q = /^\/quand-acheter\/([^/]+)\/$/.exec(c); return !!q && QA_FR.has(q[1]); }];
// Pages propres à la France, sans jumelle belge.
export const SEULES_FR = new Set(["/fr/french-days/"]);
// La variante France (scripts/france.mjs, Worker sur quandacheter.com/fr/*) est-elle en ligne ? Le job « neuf » de publier.yml
// le vérifie avant le build belge (fichier témoin /fr/france-en-ligne.txt, écrit par « france.mjs apres ») et passe FRANCE_EN_LIGNE=1.
// Sans elle, le site belge ne pointe que vers les pages /fr/ qu'il construit lui-même (src/app/fr) : jamais de lien vers une page absente.
// La variante force true (france/patchs.mjs).
const EN_LIGNE = process.env.FRANCE_EN_LIGNE === "1";
const RAYON = "/meilleur-moment-pour-acheter/";
const FIXES = new Set(["/", "/soldes/", "/soldes/dates/", "/calendrier/", "/black-friday/"]);
// Plan du site de la France en ligne (publier.yml, PLAN_FR : une adresse par ligne) : la Belgique forme ses pages de marque, de budget ou de sélection sur ses fiches,
// la France sur les siennes, et 268 pages belges citaient une page /fr/ absente ou fermée le 1/01/2027. Sans ce fichier (construction locale, variante France) : les règles ci-dessous seules.
let planFr: Set<string> | null | undefined;
export const auPlanFr = (chemin: string) => { if (planFr === undefined) { const f = process.env.PLAN_FR; let l: string[] = []; try { if (f) l = fs.readFileSync(f, "utf8").split("\n").filter(Boolean); } catch {} planFr = l.length > 300 ? new Set(l) : null; } return !planFr || planFr.has(chemin); };
// Page belge -> page France jumelle ouverte aux moteurs, ou null.
// France en ligne : toutes les pages du site ont leur jumelle sous /fr/ ; une fiche ne compte que si elle est indexable en France
// (offre chiffrée livrable en France, lib/fiche-pays). Sinon : accueil, soldes, calendrier, Black Friday et rayons du menu, comme avant.
export const versFr = (chemin: string): string | null => { const f = versFrRegles(chemin); return f && auPlanFr(f) ? f : null; };
function versFrRegles(chemin: string): string | null {
  if (!EN_LIGNE) {
    if (FIXES.has(chemin)) return `/fr${chemin}`;
    if (chemin.startsWith(RAYON)) { const s = chemin.slice(RAYON.length).replace(/\/$/, ""); return rayonsFr().some((c) => c.slug === s) ? `/fr${RAYON}${s}/` : null; }
    return null;
  }
  if (!chemin.startsWith("/") || chemin.startsWith("/fr/") || SEULES_FR.has(`/fr${chemin}`) || /^\/(api|pilote|partage)\//.test(chemin) || BELGES.some((r) => typeof r === "function" ? r(chemin) : r.test(chemin))) return null;
  const f = /^\/produit\/([^/]+)\/$/.exec(chemin); if (f) { const p = product(f[1]); return p && ouverteBe(p) && indexableFr(p) ? `/fr${chemin}` : null; }
  // Comparatif : la variante France forme ses duels sur ses propres fiches, sans les magasins qui ne livrent pas la France (bol…).
  // Un modèle qui n'a que de ces fiches n'y existe pas, ni le duel : pas de lien vers une page absente.
  const d = /^\/comparer\/([^/]+)\/$/.exec(chemin); if (d) { const x = duels().find((y) => y.slug === d[1]); return x && [x.a, x.b].every((m) => m.list.some((p) => !PAS_EN_FRANCE.has(p.merchant))) ? `/fr${chemin}` : null; }
  if (chemin.startsWith(RAYON)) return category(chemin.slice(RAYON.length).replace(/\/$/, "")) ? `/fr${chemin}` : null;
  // Filles du silo smartphones : même seuil sur les fiches livrables en France (lib/smartphones-silo, filleOuverteFr).
  // « Quand acheter » d'une famille : la variante France la construit avec ses fiches (sans bol) ; jumelle seulement si elle y existe (3 fiches au moins)
  // et y est ouverte aux moteurs (lib/families, ouverture : même calcul sur les seules fiches livrables en France), et la page belge passe les seuils
  // de tous les silos (lib/indexee : une famille fermée en Belgique ne reçoit pas de lien vers sa jumelle).
  const q = /^\/quand-acheter\/([^/]+)\/$/.exec(chemin); if (q) { if (!filleOuverteFr(q[1])) return null; const f = (FAMILIES as unknown as Family[]).find((x) => x.slug === q[1]); if (!f) return null;
    const ps = membresDans(f, live().filter((p) => !PAS_EN_FRANCE.has(p.merchant))); return ps.length >= 3 && ouverture(f, ps).ok && indexee(f) ? `/fr${chemin}` : null; }
  return `/fr${chemin}`;
}
// La même règle vue du site néerlandais (src/lib/langue.ts) : chemin = adresse néerlandaise de la page (scripts/nl.mjs traduit ces motifs comme elle),
// fiche lue sur le site néerlandais (mêmes offres, même calcul indexableFr). Vrai si la jumelle belge de cette page a une jumelle France ouverte aux moteurs.
export function jumelleFrOuverte(chemin: string): boolean {
  if (FIXES.has(chemin)) return true;
  if (!EN_LIGNE || /^\/(api|pilote|partage)\//.test(chemin) || BELGES.some((r) => typeof r === "function" ? r(chemin) : r.test(chemin))) return false;
  const f = /^\/produit\/([^/]+)\/$/.exec(chemin); if (f) { const p = product(f[1]); return !!p && ouverteBe(p) && indexableFr(p); }
  return true;
}
// Fiche France seulement (magasin qui ne livre pas la Belgique, Costway ; SEULS_FR de config/merchants.mjs) : construite seulement sous /fr/, sans jumelle belge.
const seuleFr = (chemin: string) => { const f = /^\/fr\/produit\/([^/]+)\/$/.exec(chemin), p = f ? product(f[1]) : undefined; return p && releveFr(p) ? p : null; };
// Page France -> page belge, ou null (jamais pour une fiche France seulement : pas de hreflang fr-BE vers une page absente).
export function versBe(chemin: string): string | null { if (!chemin.startsWith("/fr/") || seuleFr(chemin)) return null; const be = chemin.slice(3); return versFr(be) === chemin ? be : null; }
// Page France ouverte aux moteurs : jumelle d'une page belge, page propre à la France, ou fiche ouverte en France (indexableFr), que la fiche belge le soit ou non.
export const ouverteFr = (chemin: string) => { if (SEULES_FR.has(chemin)) return true; const f = /^\/fr\/produit\/([^/]+)\/$/.exec(chemin), p = f ? product(f[1]) : undefined; return f ? !!p && indexableFr(p) : !!versBe(chemin); };
