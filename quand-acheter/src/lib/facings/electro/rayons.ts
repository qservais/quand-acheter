import { source } from "../types";
import { byCategory, inStock, type Product } from "@/lib/data";
import { best } from "@/lib/offers";
import { lire, type Lu } from "./lire";
// Gros électroménager : chaque rayon se range par gabarit, du plus petit au plus grand.
// Un gabarit = une case du rayon (format, largeur, charge ou bouteilles), dessinée à l'échelle dans le bloc du haut.
export type Dessin = "frigo" | "combi" | "us" | "bahut" | "lv" | "ll" | "tl" | "four" | "taque" | "hotte" | "cuisiniere" | "mo" | "niche" | "cave";
// w × h : silhouette en cm (largeur réelle de la case, hauteur courante) ; r : rayon du hublot pour le linge.
export type Case = { v: string; l: string; d: Dessin; w: number; h: number; r?: number; t: (x: Lu) => boolean };
type Opt = { v: string; l: string; t: (x: Lu) => boolean };
export type Rayon = {
  nom: string; // nom du filtre principal
  cote: boolean; // la case est une largeur : on trace la cote sous la silhouette
  cases: Case[];
  autres: { id: string; nom: string; opts: Opt[] }[];
  // Ce que montre la pastille de la carte : la taille en gras, le reste à côté.
  puce: (x: Lu) => [string, string] | null;
};
const POSE = { id: "pose", nom: "Pose", opts: [{ v: "pl", l: "Pose libre", t: (x: Lu) => x.pose === "pl" }, { v: "enc", l: "Encastrable", t: (x: Lu) => x.pose === "enc" }] };
const enc = (x: Lu) => (x.pose === "enc" ? "encastrable" : "");
const larg = (a: number, b: number) => (x: Lu) => x.cm !== undefined && x.cm >= a && x.cm <= b;
const kg = (a: number, b: number) => (x: Lu) => x.kg !== undefined && x.kg >= a && x.kg <= b;
const bout = (a: number, b: number) => (x: Lu) => x.b !== undefined && x.b >= a && x.b <= b;
const CHARGE = { id: "charge", nom: "Charge", opts: [{ v: "7", l: "7 kg et moins", t: kg(0, 7) }, { v: "8", l: "8 kg", t: kg(8, 8) }, { v: "9", l: "9 kg", t: kg(9, 9) }, { v: "10", l: "10 kg et plus", t: kg(10, 99) }] };
const parKg: Case[] = [{ v: "8", l: "8 kg et moins", d: "ll", w: 60, h: 85, r: 17, t: kg(0, 8) }, { v: "9", l: "9 kg", d: "ll", w: 60, h: 85, r: 20, t: kg(9, 9) }, { v: "10", l: "10 kg et plus", d: "ll", w: 60, h: 85, r: 23, t: kg(10, 99) }];
const linge: Rayon = { nom: "Charge", cote: false, cases: parKg, autres: [], puce: (x) => (x.kg ? [`${x.kg} kg`, ""] : null) };
const FORMATS: Record<string, string> = { mini: "Mini", porte: "1 porte", combi: "Combiné", us: "Américain", armoire: "Armoire", bahut: "Bahut" };
export const RAYONS: Record<string, Rayon> = {
  refrigerateurs: {
    nom: "Format", cote: false, autres: [POSE],
    cases: [{ v: "mini", l: "Mini", d: "frigo", w: 48, h: 85, t: (x) => x.f === "mini" }, { v: "porte", l: "1 porte", d: "frigo", w: 60, h: 150, t: (x) => x.f === "porte" }, { v: "combi", l: "Combiné", d: "combi", w: 60, h: 190, t: (x) => x.f === "combi" }, { v: "us", l: "Américain", d: "us", w: 91, h: 178, t: (x) => x.f === "us" }],
    puce: (x) => (x.f ? [FORMATS[x.f], enc(x)] : null),
  },
  congelateurs: {
    nom: "Format", cote: false, autres: [POSE],
    cases: [{ v: "armoire", l: "Armoire", d: "frigo", w: 60, h: 170, t: (x) => x.f === "armoire" }, { v: "bahut", l: "Bahut", d: "bahut", w: 100, h: 85, t: (x) => x.f === "bahut" }],
    puce: (x) => (x.f ? [FORMATS[x.f], enc(x)] : null),
  },
  "lave-vaisselle": {
    nom: "Largeur", cote: true, autres: [POSE],
    cases: [{ v: "compact", l: "Compact", d: "lv", w: 44, h: 44, t: (x) => x.f === "compact" }, { v: "45", l: "45 cm", d: "lv", w: 45, h: 85, t: larg(45, 45) }, { v: "60", l: "60 cm", d: "lv", w: 60, h: 85, t: larg(60, 60) }],
    puce: (x) => (x.cm ? [x.f === "compact" ? "Compact" : `${x.cm} cm`, enc(x)] : x.pose === "enc" ? ["Encastrable", ""] : null),
  },
  "lave-linge": {
    nom: "Chargement", cote: true, autres: [CHARGE],
    cases: [{ v: "tl", l: "Par le dessus", d: "tl", w: 40, h: 90, t: (x) => x.f === "tl" }, { v: "front", l: "Frontal", d: "ll", w: 60, h: 85, r: 20, t: (x) => x.f === "front" }],
    puce: (x) => (x.kg ? [`${x.kg} kg`, x.f === "tl" ? "top" : ""] : x.f === "tl" ? ["Top", ""] : null),
  },
  "seche-linge": linge,
  "lave-linge-sechants": linge,
  fours: {
    nom: "Type", cote: false, autres: [],
    cases: [{ v: "four", l: "Four", d: "four", w: 60, h: 60, t: (x) => x.f === "four" }, { v: "vapeur", l: "Four vapeur", d: "four", w: 60, h: 60, t: (x) => x.f === "vapeur" }],
    puce: (x) => (x.f === "vapeur" ? ["Vapeur", ""] : null),
  },
  taques: {
    nom: "Largeur", cote: true,
    autres: [{ id: "type", nom: "Type", opts: [{ v: "induction", l: "Induction", t: (x) => x.f === "induction" }, { v: "gas", l: "Gaz", t: (x) => x.f === "gas" }, { v: "hotte", l: "Avec hotte intégrée", t: (x) => x.f === "hotte" }] }],
    cases: [{ v: "60", l: "60 cm", d: "taque", w: 60, h: 52, t: larg(0, 65) }, { v: "70", l: "70 à 75 cm", d: "taque", w: 72, h: 52, t: larg(66, 76) }, { v: "80", l: "80 cm", d: "taque", w: 80, h: 52, t: larg(77, 85) }, { v: "90", l: "90 cm et plus", d: "taque", w: 90, h: 52, t: larg(86, 200) }],
    puce: (x) => (x.cm ? [`${x.cm} cm`, x.f === "gas" ? "gaz" : x.f === "hotte" ? "hotte intégrée" : ""] : x.f === "hotte" ? ["Hotte intégrée", ""] : null),
  },
  hottes: {
    nom: "Largeur", cote: true, autres: [],
    cases: [{ v: "50", l: "50 cm et moins", d: "hotte", w: 50, h: 60, t: larg(0, 55) }, { v: "60", l: "60 cm", d: "hotte", w: 60, h: 60, t: larg(56, 65) }, { v: "70", l: "70 à 80 cm", d: "hotte", w: 75, h: 60, t: larg(66, 85) }, { v: "90", l: "90 cm", d: "hotte", w: 90, h: 60, t: larg(86, 95) }, { v: "100", l: "Plus de 90 cm", d: "hotte", w: 110, h: 60, t: larg(96, 200) }],
    puce: (x) => (x.cm ? [`${x.cm} cm`, ""] : null),
  },
  "micro-ondes": {
    nom: "Pose", cote: false, autres: [],
    cases: [{ v: "pl", l: "Pose libre", d: "mo", w: 48, h: 28, t: (x) => x.f === "pl" }, { v: "enc", l: "Encastrable", d: "niche", w: 60, h: 38, t: (x) => x.f === "niche" }],
    puce: (x) => (x.f === "niche" ? ["Encastrable", ""] : x.f === "pl" ? ["Pose libre", ""] : null),
  },
  cuisinieres: {
    nom: "Largeur", cote: true,
    autres: [{ id: "cuisson", nom: "Cuisson", opts: [{ v: "elec", l: "Induction ou électrique", t: (x) => x.f === "elec" }, { v: "gas", l: "Gaz", t: (x) => x.f === "gas" }, { v: "mix", l: "Mixte", t: (x) => x.f === "mix" }] }],
    cases: [{ v: "50", l: "50 cm", d: "cuisiniere", w: 50, h: 85, t: larg(0, 55) }, { v: "60", l: "60 cm", d: "cuisiniere", w: 60, h: 85, t: larg(56, 70) }, { v: "90", l: "90 cm", d: "cuisiniere", w: 90, h: 90, t: larg(71, 95) }, { v: "100", l: "100 cm et plus", d: "cuisiniere", w: 110, h: 90, t: larg(96, 200) }],
    puce: (x) => (x.cm ? [`${x.cm} cm`, x.f === "gas" ? "gaz" : x.f === "mix" ? "mixte" : ""] : null),
  },
  "caves-a-vin": {
    nom: "Bouteilles", cote: false, autres: [POSE],
    cases: [{ v: "30", l: "Moins de 30", d: "cave", w: 30, h: 82, t: bout(0, 29) }, { v: "100", l: "30 à 99", d: "cave", w: 60, h: 85, t: bout(30, 99) }, { v: "200", l: "100 à 199", d: "cave", w: 60, h: 145, t: bout(100, 199) }, { v: "300", l: "200 et plus", d: "cave", w: 68, h: 180, t: bout(200, 999) }],
    puce: (x) => (x.b ? [`${x.b} bouteilles`, enc(x)] : x.pose === "enc" ? ["Encastrable", ""] : null),
  },
};
// Une lecture par produit (le nom ne change pas pendant le rendu).
const vu = new Map<string, Lu>();
// Ce que la silhouette dit d'un appareil (« Combi », « Encastrable ») : sur la photo des cartes, et des modèles ajoutés par les filtres.
export const puceTexte = (p: Product) => RAYONS[p.category]?.puce(lu(p))?.filter(Boolean).join(" · ") ?? "";
export const lu = (p: Product) => { let x = vu.get(p.id); if (!x) { x = lire(source(p)); vu.set(p.id, x); } return x; };
export const rayonDe = (cat: string) => RAYONS[cat];
// Place de la case dans le rayon (les inconnus après les autres).
export const caseDe = (p: Product) => { const r = RAYONS[p.category]; if (!r) return -1; const x = lu(p); return r.cases.findIndex((c) => c.t(x)); };
export const prixDe = (p: Product) => { const b = best(p); return b.stock ? b.price : p.history.at(-1)!.p; };
const mediane = (l: number[]) => { const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2); };
// Prix des produits en stock d'un ensemble : nombre, moins cher, médiane.
export const stats = (ps: Product[]) => { const l = ps.filter(inStock).map(prixDe); return l.length ? { n: l.length, min: Math.min(...l), med: mediane(l) } : null; };
export const parCase = (cat: string, ps: Product[] = byCategory(cat)) => { const r = RAYONS[cat]; return r ? r.cases.map((c) => ({ c, s: stats(ps.filter((p) => c.t(lu(p)))) })).filter((x) => !!x.s) : []; };
export const parPose = (ps: Product[]) => ({ libre: stats(ps.filter((p) => lu(p).pose === "pl")), encastrable: stats(ps.filter((p) => lu(p).pose === "enc")) });
// Rang par défaut. La page ne montre que les 240 premières cartes et les filtres n'agissent que sur elles :
// on entrelace donc les gabarits au prorata de leur taille (le moins cher de chaque gabarit d'abord), pour que chaque filtre ait ses modèles.
const rangs = new Map<string, Map<string, number>>();
export function rangDe(p: Product) {
  let m = rangs.get(p.category);
  if (!m) {
    m = new Map(); const r = RAYONS[p.category], ps = byCategory(p.category), n = r?.cases.length ?? 0, par = new Map<number, Product[]>();
    for (const q of ps) { const i = caseDe(q), k = i < 0 ? n : i; par.set(k, [...(par.get(k) ?? []), q]); }
    for (const [k, l] of par) for (const st of [true, false]) { const x = l.filter((q) => inStock(q) === st).sort((a, b) => prixDe(a) - prixDe(b)); x.forEach((q, j) => m!.set(q.id, (st ? 0 : 1e8) + (j / x.length) * 1e6 + k)); }
    rangs.set(p.category, m);
  }
  return m.get(p.id) ?? 2e8 + prixDe(p);
}
