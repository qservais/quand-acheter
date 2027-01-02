// Modèle d'une console lu dans son nom, et son prix de référence chez un autre magasin que bol. Sans import : lu par lib/consoles-silo, lib/data et les tests.
// Chez bol, des revendeurs vendent la PS5 numérique 1 029 € et plus quand DreamLand la vend 599,99 € (1/01/2027) : « au plus bas depuis 20 jours » est vrai, « Bon moment » est faux.
export type Genre = "console" | "pack" | "flou" | "autre";
const AUTRE = /\b(portal|lecteur à distance|remote player|manettes?|controller|casques?|headset|stick|lunettes)\b|predator atlas|\blegion (5|pro|t\d)\b|pc de bureau/i;
const PACK = /\s\+\s|\binclut\b|\bcode in (a|the) box\b|\bpack\b\s*:?\s*(?!(sony|nintendo|microsoft|playstation|xbox)\b)[\p{L}\d]/iu;
export const genre = (n: string): Genre => AUTRE.test(n) ? "autre" : PACK.test(n) ? "pack" : /\bpack\b/i.test(n) ? "flou" : "console";
// Versions d'une même console, dans l'ordre où on les teste (la première qui reconnaît le nom l'emporte).
export const VERSIONS: Record<string, [string, RegExp][]> = {
  ps5: [["PS5 Pro", /\bpro\b/i], ["PS5 numérique", /digital|num[ée]rique/i], ["PS5 avec lecteur", /./]],
  "switch-2": [["Switch 2", /./]],
  "nintendo-switch": [["Switch Lite", /\blite\b/i], ["Switch OLED", /\boled\b/i], ["Switch", /./]],
  "xbox-series": [["Xbox Series X", /series x\b/i], ["Xbox Series S", /series s\b/i], ["Autre Xbox", /./]],
};
const CONSOLES: [string, RegExp][] = [["ps5", /playstation ?5\b|\bps5\b/i], ["switch-2", /\bswitch ?2\b/i], ["nintendo-switch", /\bnintendo switch\b/i], ["xbox-series", /\bxbox series [xs]\b/i]];
export function modele(nom: string): string | null {
  const f = genre(nom) === "autre" ? null : CONSOLES.find(([, re]) => re.test(nom))?.[0];
  return f ? VERSIONS[f].find(([, re]) => re.test(nom))![0] : null;
}
// Un pack avec un jeu coûte normalement 10 à 20 % de plus que la console seule : l'écart ne compte qu'au-delà de 25 %.
export const ECART = 1.25;
export type Reference = { modele: string; prix: number; chez: string };
export function repere(nom: string, prix: number, offres: Reference[]): (Reference & { max: number }) | null {
  const m = modele(nom), r = m ? offres.filter((o) => o.modele === m).sort((a, b) => a.prix - b.prix)[0] : undefined;
  return r && prix > r.prix * ECART ? { ...r, max: r.prix * ECART } : null;
}
