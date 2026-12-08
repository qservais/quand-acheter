// Prix maximum officiel du mazout de chauffage (data/mazout.json, écrit chaque jour par scripts/mazout.mjs).
// Aucune prévision : on situe le prix du jour dans l'année écoulée, rien de plus.
import fs from "node:fs";
import path from "node:path";
// L'adresse de la page : « mazout » seul est traduit (stookolie) sur le site néerlandais, comme les familles.
export const SLUG = "mazout", ADRESSE = `/quand-acheter/${SLUG}/`;
type Pt = [string, number];
type Db = { source: string; url: string; lu: string; petit: Pt[]; grand: Pt[]; annees: [string, number][] };
let db: Db | null | undefined;
const lire = () => db !== undefined ? db : (db = (() => { try { const d = JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "mazout.json"), "utf8")) as Db; return d.petit?.length ? d : null; } catch { return null; } })());
const DAY = 864e5, avant = (d: string, n: number) => new Date(Date.parse(d) - n * DAY).toISOString().slice(0, 10);
// Le plus bas (ou le plus haut) de la période, au jour le plus récent où il a été atteint.
const extreme = (l: Pt[], bas: boolean) => l.reduce((a, b) => (bas ? b[1] <= a[1] : b[1] >= a[1]) ? b : a);
export function mazout() {
  const d = lire(); if (!d) return null;
  const [jour, prix] = d.petit.at(-1)!, an = d.petit.filter(([x]) => x > avant(jour, 365)), mois = an.filter(([x]) => x > avant(jour, 30)), v = an.map((x) => x[1]);
  // Part des jours de l'année écoulée où le prix maximum était plus bas (ou plus haut) qu'aujourd'hui.
  const sous = Math.round((v.filter((x) => x < prix).length / v.length) * 100), dessus = Math.round((v.filter((x) => x > prix).length / v.length) * 100);
  const ton: "good" | "mid" | "wait" = sous <= 25 ? "good" : sous >= 75 ? "wait" : "mid";
  // Depuis quand ce prix tient, et le prix précédent.
  const k = d.petit.findLastIndex((x) => x[1] !== prix), prec = k >= 0 ? d.petit[k] : null, depuis = d.petit[k + 1][0];
  const il = (n: number) => d.petit.findLast(([x]) => x <= avant(jour, n)) ?? null;
  const grand = d.grand.at(-1)?.[0] === jour ? d.grand.at(-1)![1] : null;
  return { jour, prix, grand, sous, dessus, ton, prec, depuis, semaine: il(7), trente: il(30), jours: an.length,
    bas: extreme(an, true), haut: extreme(an, false), bas30: extreme(mois, true), haut30: extreme(mois, false), moyenne: v.reduce((a, b) => a + b, 0) / v.length,
    serie: an, annees: d.annees, source: d.source, url: d.url, lu: d.lu };
}
// 1,255 €/L : le SPF publie le prix au millième d'euro.
export const litre = (n: number) => `${n.toLocaleString("fr-BE", { minimumFractionDigits: 3, maximumFractionDigits: 3 })}\u00a0€/L`;
