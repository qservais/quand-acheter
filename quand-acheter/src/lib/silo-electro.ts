// Silo « électroménager » (docs/seo/2026-12-17-silo-electromenager.md) : page d'entrée /quand-acheter/electromenager/, mères /meilleur-moment-pour-acheter/{rayon}/
// et filles /quand-acheter/{famille}/ (config/families.mjs). Tout est calculé à chaque publication : aucun rayon, prix ni date écrit ici.
// Un rayon entre dans le silo s'il compte au moins SUIVIS_MIN modèles suivis depuis 14 jours (même seuil que les soldes par rayon, lib/soldes) : les 5 mieux fournis.
import { offreFiable } from "./prix-fiable";
import { byCategory, category, groupe, inStock, live, MONTHS, type Category, type Product } from "./data";
import { best } from "./offers";
import { nomMarque } from "./collections";
import { blackFriday, cyberMonday } from "./events";
import { MIN as BF_MIN } from "./black-friday";
import { families, members, type Family } from "./families";
import { rayonsSoldes, suivis } from "./soldes";
import { stats30, type Stats30 } from "./soldes-silo";
import { uniques } from "./variantes";
import { QA_FR } from "../../config/langues.mjs";
export const HUB = "/quand-acheter/electromenager/";
export const SUIVIS_MIN = 8;
// Rayons d'électroménager : gros électroménager et appareils de « Maison et cuisine » (pas la vaisselle, les meubles ni les coffrets).
const PAS_APPAREIL = new Set(["coffrets-gourmands", "poeles-casseroles", "dessertes", "filtres-a-eau", "balances-cuisine"]);
const candidats = () => live().reduce((s, p) => s.add(p.category), new Set<string>());
let cats: Category[] | null = null;
export const rayonsCandidats = () => cats ??= [...candidats()].map((s) => category(s)).filter((c): c is Category => !!c && !PAS_APPAREIL.has(c.slug) && ["Gros électroménager", "Maison et cuisine"].includes(groupe(c.slug) ?? ""));
// Un modèle compté une fois (versions et couleurs réunies, lib/variantes).
export const modeles = (ps: Product[]) => uniques(ps).length;
export type RayonElectro = { c: Category; suivis: Product[]; n: number; fiches: number; s: Stats30; filles: Family[]; soldes: boolean };
let rz: RayonElectro[] | null = null;
export const rayonsElectro = (): RayonElectro[] => rz ??= rayonsCandidats().map((c) => { const sv = suivis(c.slug); return { c, suivis: sv, n: modeles(sv), fiches: modeles(byCategory(c.slug)), s: stats30(sv), filles: families.filter((f) => f.cat === c.slug), soldes: rayonsSoldes().some((x) => x.slug === c.slug) }; })
  .filter((x) => x.n >= SUIVIS_MIN).sort((a, b) => b.n - a.n).slice(0, 5);
export const estElectro = (cat: string) => rayonsElectro().some((x) => x.c.slug === cat);
// La page d'entrée n'est ouverte aux moteurs qu'avec au moins 3 rayons suivis.
export const hubOk = () => rayonsElectro().length >= 3;
// Rayons encore suivis depuis trop peu de temps : leurs fiches comptées et le premier jour de relevé quotidien (médian), sans autre chiffre.
const jour1 = (ps: Product[]) => { const l = ps.map((p) => p.history.find((h) => !h.a)?.d).filter((d): d is string => !!d).sort(); return l[l.length >> 1] ?? ""; };
export const rayonsRecents = () => rayonsCandidats().filter((c) => !estElectro(c.slug) && groupe(c.slug) === "Gros électroménager").map((c) => ({ c, fiches: modeles(byCategory(c.slug)), depuis: jour1(byCategory(c.slug)) })).filter((x) => x.fiches >= 20).sort((a, b) => b.fiches - a.fiches);
// Marques d'un rayon : la marque de la fiche, sinon la première marque connue du rayon citée dans le nom (« Aspirateur robot iRobot Roomba… »).
const cle = (b: string) => b.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
// Accessoires et consommables rangés dans le rayon (packs d’entretien, filtres, sacs…) : hors des prix par marque.
export const ACCESSOIRE = /^(?:\d+\s*x?\s*)?(?:sacs?|filtres?|brosses?|kit|pack|lot|set de|pi[èe]ces?|d[ée]tartrant|nettoyant|pastilles)\b|\bpack d.entretien|\bd[ée]tartrant|\b(?:filtres?|brosses?|pi[èe]ces?) de rechange|\bsacs? (?:d.aspirateur|pour)\b|\bpastilles? de nettoyage/i;
export type Marque = { nom: string; n: number; med: number; min: number; p: Product; fille?: Family };
export function marques(cat: string): Marque[] {
  const ps = byCategory(cat), noms = new Map<string, Map<string, number>>();
  for (const p of ps) if (p.brand) { const k = cle(p.brand), m = noms.get(k) ?? noms.set(k, new Map()).get(k)!; m.set(p.brand, (m.get(p.brand) ?? 0) + 1); }
  const de = (p: Product) => { if (p.brand) return cle(p.brand); const mots = new Set(p.name.split(/[\s,–\-/()]+/).map(cle)); return [...noms.keys()].find((k) => k.length > 2 && mots.has(k)); };
  const g = Map.groupBy(uniques(ps.filter((p) => offreFiable(p) && !ACCESSOIRE.test(p.name))), (p) => de(p) ?? "");
  // Fille de la marque : celle dont le motif reconnaît le nom de la marque (« De’Longhi », « Dyson »), sinon celle qui réunit au moins la moitié de ses modèles, sinon aucune.
  const fille = (k: string, l: Product[]) => { const fs = families.filter((f) => f.cat === cat), ids = new Set(l.map((p) => p.id));
    const parNom = fs.find((f) => [...noms.get(k)!.keys()].some((b) => f.match.test(b) || f.match.test(`${b} `)));
    if (parNom) return parNom;
    const commun = fs.map((f) => ({ f, n: uniques(members(f)).filter((m) => ids.has(m.id)).length })).sort((a, b) => b.n - a.n)[0];
    return commun && commun.n >= l.length / 2 ? commun.f : undefined; };
  return [...g].filter(([k, l]) => k && l.length >= 3).map(([k, l]) => { const px = l.map((p) => ({ p, x: best(p).price })).sort((a, b) => a.x - b.x), nom = [...noms.get(k)!].sort((a, b) => b[1] - a[1])[0][0];
    return { nom: nomMarque(nom === nom.toUpperCase() && nom.length > 3 ? nom[0] + nom.slice(1).toLowerCase() : nom), n: l.length, med: px[px.length >> 1].x, min: px[0].x, p: px[0].p, fille: fille(k, l) }; })
    .sort((a, b) => b.n - a.n || a.med - b.med);
}
// Générations : le numéro que le fabricant donne à une gamme (Dyson V8 → V16, Roborock Saros 10 → 20, Dreame X40 → X60…).
// Seul le numéro est lu ; aucune date de sortie n'est supposée : la date montrée est la première apparition du modèle dans nos données.
type Ligne = { l: string; re: RegExp; nom: (n: number) => string };
const GENS: Record<string, Ligne[]> = {
  dyson: [{ l: "Dyson V", re: /\bV(\d{1,2})s?\b/, nom: (n) => `V${n}` }],
  roborock: [{ l: "Roborock Saros", re: /\bsaros (\d{2})(?![\dr])/i, nom: (n) => `Saros ${n}` }, { l: "Roborock Qrevo Edge", re: /\bqrevo edge(?: (\d)(?=[a-z]?\b))?/i, nom: (n) => n > 1 ? `Qrevo Edge ${n}` : "Qrevo Edge" }],
  dreame: [{ l: "Dreame X", re: /\bX(\d0)s?\b/, nom: (n) => `X${n}` }, { l: "Dreame L", re: /\bL([4-9]0)s?\b/, nom: (n) => `L${n}` }],
  "robot-ecovacs": [{ l: "Ecovacs Deebot T", re: /\bdeebot t(\d{2})\b/i, nom: (n) => `Deebot T${n}` }, { l: "Ecovacs Deebot X", re: /\bdeebot x(\d)\b/i, nom: (n) => `Deebot X${n}` }],
};
export type Gen = { g: number; nom: string; n: number; des: number; p: Product; vu: string };
export type Lignee = { l: string; gens: Gen[]; ecart: number; cat: string; fille: Family };
const lire = (re: RegExp, name: string) => { const m = re.exec(name); return m ? Number(m[1] ?? 1) : null; };
export function generations(f: Family): Lignee[] {
  return (GENS[f.slug] ?? []).map((x) => {
    const g = Map.groupBy(members(f).filter((p) => lire(x.re, p.name) !== null), (p) => lire(x.re, p.name)!);
    const gens = [...g].map(([n, l]) => { const st = l.filter((p) => offreFiable(p)).map((p) => ({ p, x: best(p).price })).sort((a, b) => a.x - b.x);
      return st.length ? { g: n, nom: x.nom(n), n: modeles(l), des: st[0].x, p: st[0].p, vu: l.map((p) => p.history[0]?.d ?? p.firstSeen).sort()[0] } : null; }).filter((y): y is Gen => !!y).sort((a, b) => a.g - b.g);
    return { l: x.l, gens, ecart: gens.length > 1 ? gens.at(-1)!.des / gens[0].des - 1 : 0, cat: f.cat, fille: f };
  }).filter((x) => x.gens.length >= 2);
}
export const generationsRayon = (cat: string) => families.filter((f) => f.cat === cat).flatMap(generations);
// Black Friday mesuré sur ces rayons (même règle que lib/black-friday : plus bas du lundi au Cyber Monday contre plus bas des 90 jours avant).
// En dessous de BF_MIN produits mesurés : pas de pourcentage, rien n'est affiché.
const plus = (d: string, n: number) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
export function bfElectro(an: number, cat?: string) {
  const bf = blackFriday(an), cm = cyberMonday(an), lundi = plus(bf, -4), de = plus(lundi, -90), l = new Set(cat ? [cat] : rayonsElectro().map((x) => x.c.slug));
  let n = 0, moins = 0;
  for (const p of live()) { if (!l.has(p.category)) continue; const h = p.history.filter((x) => x.s), av = h.filter((x) => x.d >= de && x.d < lundi), pe = h.filter((x) => x.d >= lundi && x.d <= cm);
    if (!av.length || !pe.length) continue; n++; if (Math.min(...pe.map((x) => x.p)) <= Math.min(...av.map((x) => x.p)) * 0.99) moins++; }
  return { an, n, moins, ok: n >= BF_MIN };
}
// « novembre, décembre et janvier »
export const mois = (l: number[]) => l.toSorted((a, b) => a - b).map((x) => MONTHS[x - 1]).join(", ").replace(/, ([^,]+)$/, " et $1");
// Mois le plus souvent favorable parmi les rayons du silo (config/categories.mjs, bestMonths) : [mois, nombre de rayons].
// Mois favorables : repères habituels écrits à la main (config/categories.mjs, bestMonths), pas encore mesurés par nos relevés.
export const moisCommun = () => { const k = new Map<number, number>(); for (const x of rayonsElectro()) for (const m of x.c.bestMonths) k.set(m, (k.get(m) ?? 0) + 1); return [...k].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0] ?? null; };
// Part des modèles suivis au plus bas aujourd'hui (sous leur plus bas de la fenêtre, ou à ce plus bas après une baisse).
export const basPart = (s: Stats30) => s.n ? (s.sous + s.apresBaisse) / s.n : 0;
// Nouvelles filles du silo (QA_FR) : ouvertes aux moteurs seulement avec une donnée propre (au moins FILLE_MIN modèles suivis depuis 14 jours, ou une frise de générations).
export const FILLE_MIN = 5;
const jours = (p: Product) => new Set(p.history.map((h) => h.d)).size;
export const statsFille = (f: Family) => stats30(members(f).filter((p) => inStock(p) && jours(p) >= 14));
export const filleOk = (f: Family) => !QA_FR.has(f.slug) || statsFille(f).n >= FILLE_MIN || generations(f).length > 0;
