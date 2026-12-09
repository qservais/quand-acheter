// Section France (quandacheter.com/fr/) : dates françaises et correspondance des adresses avec le site belge.
// Pas de texte affiché ici : les textes sont dans src/app/fr/, que le site néerlandais ne reprend pas (scripts/nl.mjs).
import { navCategories } from "./data";
const iso = (d: Date) => d.toISOString().slice(0, 10), at = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d));
const plus = (d: Date, j: number) => new Date(+d + j * 864e5);
// Arrêté du 27 mai 2019 : soldes de quatre semaines.
// Hiver : 2e mercredi de janvier à 8 h, le 1er si le 2e tombe après le 12. Été : dernier mercredi de juin, l'avant-dernier s'il tombe après le 28.
const mercredis = (y: number, m: number) => { const out: Date[] = []; for (let d = 1; d <= 31; d++) { const x = at(y, m, d); if (x.getUTCMonth() !== m - 1) break; if (x.getUTCDay() === 3) out.push(x); } return out; };
export function soldesFr(y: number) {
  const j = mercredis(y, 1), h = j[1].getUTCDate() > 12 ? j[0] : j[1], w = mercredis(y, 6), e0 = w.at(-1)!, e = e0.getUTCDate() > 28 ? w.at(-2)! : e0;
  return [{ id: "hiver", from: iso(h), to: iso(plus(h, 27)) }, { id: "ete", from: iso(e), to: iso(plus(e, 27)) }];
}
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
const RAYON = "/meilleur-moment-pour-acheter/";
const FIXES = new Set(["/", "/soldes/", "/calendrier/", "/black-friday/"]);
// Page belge -> page France, ou null.
export function versFr(chemin: string): string | null {
  if (FIXES.has(chemin)) return `/fr${chemin}`;
  if (chemin.startsWith(RAYON)) { const s = chemin.slice(RAYON.length).replace(/\/$/, ""); return rayonsFr().some((c) => c.slug === s) ? `/fr${RAYON}${s}/` : null; }
  return null;
}
// Page France -> page belge, ou null.
export function versBe(chemin: string): string | null { if (!chemin.startsWith("/fr/")) return null; const be = chemin.slice(3); return versFr(be) === chemin ? be : null; }
