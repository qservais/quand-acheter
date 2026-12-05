// Meubles : les cotes lues dans le nom (aucune fiche technique). Tout vient du nom ; une cote absente reste absente.
// Armoires « 150x60x236 cm » = largeur × profondeur × hauteur, « 79x176 cm » = largeur × hauteur, « 211/161x201 cm » = angle.
// Lits et matelas « 160x200 cm » = largeur × longueur. Bureaux « 120x70 cm » = largeur × profondeur, « 124x44x52 cm » avec la hauteur.
export type Genre = "armoire" | "lit" | "bureau" | "canape";
export type Forme = "droit" | "meridienne" | "angle" | "u" | "seule";
export type Cote = { g: Genre; l?: number; p?: number; h?: number; l2?: number; places?: number; forme?: Forme };
export const GENRE: Record<string, Genre> = { "armoires-dressings": "armoire", lits: "lit", matelas: "lit", bureaux: "bureau", canapes: "canape" };
const n = (x?: string) => (x ? Number(x.replace(",", ".")) : undefined);
const cache = new Map<string, Cote | null>();
export function cote(name: string, cat: string): Cote | null {
  const k = `${cat}|${name}`; if (cache.has(k)) return cache.get(k)!;
  const g = GENRE[cat]; let c: Cote | null = null;
  if (g === "canape") {
    const pl = name.match(/\b(\d)(?:,(5))? ?(?:places|pl|p)\b/i), forme: Forme = /\ben U\b/i.test(name) ? "u" : /d[’']angle/i.test(name) ? "angle" : /méridienne/i.test(name) ? (pl ? "meridienne" : "seule") : "droit";
    if (pl || forme === "seule") c = { g, places: pl ? Number(pl[1]) + (pl[2] ? 0.5 : 0) : undefined, forme };
  } else if (g === "armoire") {
    let m = name.match(/\b(\d{2,3})\/(\d{2,3})x(\d{2,3}) ?cm\b/i);
    if (m) c = { g, l: n(m[1]), l2: n(m[2]), h: n(m[3]) };
    else if ((m = name.match(/\b(\d{2,3})x(\d{2,3})x(\d{2,3}) ?cm\b/i))) c = { g, l: n(m[1]), p: n(m[2]), h: n(m[3]) };
    else if ((m = name.match(/\b(\d{2,3})x(\d{2,3}) ?cm\b/i))) c = { g, l: n(m[1]), h: n(m[2]) };
    else if ((m = name.match(/\b(\d{2,3}) ?cm de large\b/i))) c = { g, l: n(m[1]) };
  } else if (g === "lit") {
    const m = name.match(/\b(\d{2,3})x(\d{2,3})(?:x\d{1,2})? ?cm\b/i); if (m) c = { g, l: n(m[1]), p: n(m[2]) };
  } else if (g === "bureau") {
    const m = name.match(/\b(\d{2,3})x(\d{2,3})(?:x(\d{2,3}))? ?cm\b/i); if (m) c = { g, l: n(m[1]), p: n(m[2]), h: n(m[3]) };
  }
  cache.set(k, c); return c;
}
// Taille qui sert au tri : la largeur, ou le nombre de places (la méridienne seule, simple module, après les canapés).
export const taille = (c: Cote | null) => !c ? 9999 : c.g === "canape" ? (c.forme === "seule" ? 99 : c.places ?? 9999) : c.l ?? 9999;
// Cote principale, en clair : « 150 × 60 cm », « 160 × 200 cm », « 3 places ».
export const cm = (x: number) => x.toLocaleString("fr-BE");
export const places = (x: number) => `${cm(x)} place${x >= 2 ? "s" : ""}`;
