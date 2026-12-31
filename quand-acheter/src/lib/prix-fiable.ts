// Ce qu'un prix relevé peut affirmer, une seule définition pour tous les silos « quand acheter » (pages famille, mères, hub Apple, blocs de silo).
// 1. Prix d'accroche (« dès … ») : seulement une offre en stock vue dans les FRAIS_JOURS jours qui précèdent le dernier relevé du site, et relevée
//    au moins RELEVES_MIN fois. Une offre isolée (deux relevés chez un vendeur tiers, plus revue depuis) ne fait jamais le prix d'entrée.
// 2. « Au plus bas » : après une vraie baisse, sur le prix de la fiche elle-même (son magasin, jamais l'offre d'un autre magasin comparée à cet historique).
//    Fiche en stock, vue dans les FRAIS_JOURS jours du dernier relevé, au moins SUIVI_JOURS jours de nos relevés (sans les prix d'archive), prix du jour au niveau
//    (0,5 % près) du plus bas prix connu ET au moins BAISSE sous le plus haut de nos relevés. « Prix stable » : jamais BAISSE d'écart dans nos relevés.
import { inStock, meta, type Product } from "./data";
import { best, offers, type Offer } from "./offers";
export const FRAIS_JOURS = 2, RELEVES_MIN = 3, SUIVI_JOURS = 14, BAISSE = 0.02;
const J = 864e5, jour = (d: string) => Date.parse(d.slice(0, 10));
// Dernier relevé du site (data/meta.json) : la fraîcheur se compte depuis lui, pas depuis l'heure de la publication.
const dernier = () => jour(meta().lastRun ?? new Date().toISOString());
// Nos propres relevés (sans les prix d'archive).
export const propres = (p: Product) => p.history.filter((h) => !h.a);
// Offre d'un autre magasin (flux, pages de rayon) : son historique ne garde que les changements de prix, un prix stable relevé chaque jour n'y a qu'un point.
// On compte donc les jours entre son premier point et sa dernière vue, pas les points : sinon 85 % des offres fraîches en stock n'étaient jamais « fiables ».
const releves = (p: Product, o: Offer) => { if (o.own) return new Set(propres(p).map((h) => h.d)).size; const l = (o.pts ?? []).filter((x) => !x[2]); return l.length ? Math.round((jour(o.date) - jour(l[0][0])) / J) + 1 : 0; };
// Fiche vue au dernier relevé ou dans les FRAIS_JOURS jours d'avant (prix du magasin de la fiche).
export const frais = (p: Product) => dernier() - jour(p.lastSeen) <= FRAIS_JOURS * J;
// Offre qui peut porter un « dès … » : par défaut l'offre affichée de la fiche (lib/offers, best).
export const offreFiable = (p: Product, o: Offer = best(p)) => o.stock && dernier() - jour(o.date) <= FRAIS_JOURS * J && releves(p, o) >= RELEVES_MIN;
// Plus bas prix d'accroche d'une liste de fiches, ou null.
// Une annonce isolée (seule offre de la fiche, chez bol, donc souvent un vendeur tiers) ne fait le « dès … » que s'il n'y a rien d'autre : même règle que
// les pages « Quand acheter » (entrees), sinon le hub Apple annonçait un iPhone 150 € sous le prix d'entrée de sa propre page.
export const isolee = (p: Product) => offers(p).length <= 1 && best(p).id === "bol";
export const des = (ps: Product[]) => { const f = ps.filter((p) => offreFiable(p)), s = f.filter((p) => !isolee(p)), l = (s.length ? s : f).map((p) => best(p).price); return l.length ? Math.min(...l) : null; };
// Suivie depuis SUIVI_JOURS jours de nos relevés.
export const suivi = (p: Product) => { const l = propres(p); return l.length > 0 && (Date.parse(l.at(-1)!.d) - Date.parse(l[0].d)) / J >= SUIVI_JOURS; };
export const etat = (p: Product): "bas" | "stable" | null => {
  if (!inStock(p) || !frais(p) || !suivi(p)) return null;
  const l = propres(p).map((h) => h.p), prix = l.at(-1)!, hi = Math.max(...l), lo = Math.min(...l);
  if (prix <= Math.min(...p.history.map((h) => h.p)) * 1.005 && prix <= hi * (1 - BAISSE)) return "bas";
  return hi <= lo * (1 + BAISSE) ? "stable" : null;
};
export const auPlusBas = (p: Product) => etat(p) === "bas";
export const stable = (p: Product) => etat(p) === "stable";
