// « Meilleur airfryer pas cher » : pour chaque rayon, le tiers le moins cher des prix en stock, classé d'après les prix relevés.
// Le classement ne juge que le prix (baisse sous le prix habituel, plus bas connu, écart avec les autres magasins) : nous ne testons pas les appareils, la page le dit.
import { deal, live, navCategories, rond, withVerdict, type Category } from "./data";
import { offers } from "./offers";
import { buyable, order, price, solo, type Item } from "./collections";
import { accord, euros } from "./tranches";
import { anAchat } from "./events";
export type Classe = { p: Item; score: number; raisons: string[]; chez: string; atout: boolean };
export type PasCher = { slug: string; path: string; cat: string; c: Category; max: number; total: number; liste: Classe[]; top: Classe[]; items: Item[]; ok: boolean; title: string; h1: string; short: string; q: string; pas: string };
// Une page n'existe qu'avec 4 produits classables ; elle n'est proposée à Google qu'à partir de 8, dont 3 avec un vrai argument de prix.
const PAGE = 4, MIN = 8, ATOUTS = 3, TOP = 10;
// Arrondi lisible vers le haut : 469 → 500, 74 → 75, 119,99 → 120.
const PAS = [1, 1.2, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 7, 7.5, 8, 9, 10];
const lisible = (x: number) => { const e = 10 ** Math.floor(Math.log10(x)); return Math.round(PAS.find((k) => k * e >= x - 1e-6)! * e * 100) / 100; };
const magasins = (p: Item) => offers(p).filter((o) => o.stock);
// Assez suivi pour être situé : un historique (au moins 2 prix sur 2 mois) ou au moins deux magasins à comparer. Un prix haut n'est jamais classé.
const suivi = (p: Item) => p.v.tone !== "wait" && (!!deal(p, 2) || magasins(p).length > 1);
const pc = (x: number) => Math.round(x * 100);
// Le score ne tient qu'au prix : baisse sous le prix habituel, plus bas relevé, écart avec le magasin suivant.
function classer(p: Item): Classe {
  const d = deal(p, 2), l = magasins(p), x = price(p), r: string[] = [];
  // Au plus bas : jamais moins cher, et déjà vu plus cher (un prix qui n'a jamais bougé n'est pas « au plus bas »).
  const bas = !!d && x <= d.low * 1.005 && Math.max(...p.history.slice(0, -1).map((h) => h.p)) > x * 1.01, ecart = l.length > 1 ? 1 - x / l[1].price : 0;
  if (d && d.off >= 0.05) r.push(`${pc(d.off)} % sous son prix habituel`);
  if (bas) r.push("au plus bas relevé");
  if (ecart >= 0.01) r.push(`le moins cher de ${l.length} magasins (${rond(Math.round((l[1].price - x) * 100) / 100)} de moins que chez ${l[1].name})`);
  const atout = r.length > 0;
  if (!r.length) r.push(d && d.off <= -0.02 ? `${pc(-d.off)} % au-dessus de son prix habituel` : d ? `à son prix habituel (prix habituel : ${rond(Math.round(d.median * 100) / 100)})` : `même prix chez ${l.length} magasins`);
  return { p, score: (d ? Math.max(d.off, -0.1) : 0) + (bas ? 0.05 : 0) + Math.min(ecart, 0.2) + (p.v.tone === "good" ? 0.02 : 0), raisons: r, chez: l[0].name, atout };
}
let cache: PasCher[] | null = null;
export const pasChers = (): PasCher[] => cache ??= classement(live().map(withVerdict));
// Même calcul sur une autre liste de fiches : lib/langue s'en sert pour savoir si l'autre site a la page et l'ouvre aux moteurs.
export const classement = (ps: Item[]): PasCher[] => {
  const out: PasCher[] = [], an = anAchat();
  for (const c of navCategories) {
    const mine = solo(ps.filter((p) => p.category === c.slug && buyable(p)).sort(order)); if (mine.length < MIN) continue;
    // « Pas cher » : le tiers le moins cher des prix en stock du rayon, arrondi vers le haut.
    const pr = mine.map(price).sort((a, b) => a - b), max = lisible(pr[Math.floor((pr.length - 1) / 3)]);
    const liste = mine.filter((p) => price(p) <= max && suivi(p)).map(classer).sort((a, b) => b.score - a.score || price(a.p) - price(b.p)); if (liste.length < PAGE) continue;
    const top = liste.slice(0, TOP), g = accord(c), n = top.length;
    out.push({ slug: `${c.slug}-pas-cher`, path: `/meilleur/${c.slug}-pas-cher/`, cat: c.slug, c, max, total: mine.length, liste, top, items: top.map((x) => x.p), ok: liste.length >= MIN && liste.filter((x) => x.atout).length >= ATOUTS, pas: g.pas,
      title: `${g.meilleur} ${g.nom} ${g.pas} en ${an} : top ${n} au prix d’aujourd’hui en Belgique`, h1: `${g.meilleur} ${g.nom} ${g.pas} : le top ${n} du jour`, short: `Pas cher : moins de ${euros(max)} €`, q: `${g.quel} ${g.nom} ${g.pas} ?` });
  }
  return out;
};
export const pasCher = (slug: string) => pasChers().find((x) => x.slug === slug);
export const pasCherDu = (cat: string) => pasChers().find((x) => x.cat === cat && x.ok);
