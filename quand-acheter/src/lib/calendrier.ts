// Données de la page /calendrier/ : mois favorables de chaque rayon (bestMonths), regroupés par univers, avec un produit
// « phare » par rayon (le moins cher en stock qui a une photo) pour les fiches au survol. Rien de mesuré par mois :
// l'historique des prix est trop court, la répartition repose sur les mois favorables connus.
import { navCategories, groups, groupe, byCategory, withVerdict, inStock, MONTHS } from "./data";
import { sales } from "./events";

// Début des prochaines soldes d'hiver (i = 0) et d'été (i = 1) : la date de lib/events (un 3 janvier ou un 1er juillet qui tombe un dimanche avance au samedi),
// la même que sur les pages rayon, pas une date en dur.
const debut = (i: 0 | 1, now = new Date()) => { const y = now.getUTCFullYear(), t = now.toISOString().slice(0, 10), j = Number([sales(y)[i], sales(y + 1)[i]].find((s) => s.to >= t)!.from.slice(8)); return j === 1 ? "1er" : String(j); };
export const EVENEMENTS: Record<number, string[]> = { 1: [`Soldes d’hiver, dès le ${debut(0)} janvier`], 3: ["Nouveaux téléviseurs"], 7: [`Soldes d’été, dès le ${debut(1)} juillet`, "Prime Day"], 8: ["Rentrée scolaire"], 9: ["Nouveaux iPhone"], 11: ["Singles Day", "Black Friday", "Cyber Monday"], 12: ["Fêtes de fin d’année"] };

export type Phare = { slug: string; nom: string; image: string; prix: number };
export type Mois = { n: number; nom: string; evenements: string[]; rayons: { slug: string; name: string }[]; parUnivers: { nom: string; n: number }[]; phares: Phare[] };

// Univers dans l'ordre de la navigation : sert aussi d'index de couleur (classe u-0, u-1…).
export const UNIVERS = groups.map((g) => g.name);

const enStock = new Map<string, { n: number; phare: Phare | null }>();
function stock(slug: string, name: string) {
  let x = enStock.get(slug);
  if (!x) {
    const ps = byCategory(slug).map(withVerdict).filter(inStock), avecImage = ps.filter((p) => p.image).sort((a, b) => a.v.current - b.v.current);
    const p = avecImage[0];
    x = { n: ps.length, phare: p ? { slug, nom: name, image: p.image!, prix: p.v.current } : null };
    enStock.set(slug, x);
  }
  return x;
}

export function moisDuCalendrier(): Mois[] {
  return MONTHS.map((nom, i) => {
    const n = i + 1, cats = navCategories.filter((c) => c.bestMonths.includes(n));
    const compte = new Map<string, number>();
    for (const c of cats) { const g = groupe(c.slug) ?? "Autres"; compte.set(g, (compte.get(g) ?? 0) + 1); }
    const phares = cats.map((c) => ({ c, s: stock(c.slug, c.name) })).filter((x) => x.s.phare).sort((a, b) => b.s.n - a.s.n).slice(0, 4).map((x) => x.s.phare!);
    return { n, nom, evenements: EVENEMENTS[n] ?? [], rayons: cats.map((c) => ({ slug: c.slug, name: c.name })),
      parUnivers: [...compte].map(([nom, n]) => ({ nom, n })).sort((a, b) => b.n - a.n || UNIVERS.indexOf(a.nom) - UNIVERS.indexOf(b.nom)), phares };
  });
}

export function rayonsParUnivers() {
  return groups.map((g) => ({ nom: g.name, rayons: g.list.map((c) => ({ slug: c.slug, name: c.name, mois: [...c.bestMonths].sort((a, b) => a - b), phare: stock(c.slug, c.name).phare })) }));
}
