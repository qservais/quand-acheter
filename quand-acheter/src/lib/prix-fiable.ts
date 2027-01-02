// Ce qu'un prix relevé peut affirmer, une seule définition pour tous les silos « quand acheter » (pages famille, mères, hub Apple, blocs de silo).
// 1. Prix d'accroche (« dès … ») : seulement une offre en stock vue dans les FRAIS_JOURS jours qui précèdent le dernier relevé du site, et relevée
//    au moins RELEVES_MIN fois. Une offre isolée (deux relevés chez un vendeur tiers, plus revue depuis) ne fait jamais le prix d'entrée.
// 2. « Au plus bas » : après une vraie baisse, sur le prix de la fiche elle-même (son magasin, jamais l'offre d'un autre magasin comparée à cet historique).
//    Fiche en stock, vue dans les FRAIS_JOURS jours du dernier relevé, au moins SUIVI_JOURS jours de nos relevés (sans les prix d'archive), prix du jour au niveau
//    (0,5 % près) du plus bas prix connu ET au moins BAISSE sous le plus haut de nos relevés. « Prix stable » : jamais BAISSE d'écart dans nos relevés.
import { inStock, meta, type Product } from "./data";
import { best, offers, type Offer } from "./offers";
import { statut } from "./statut-prix";
import { annonce } from "../../config/soldes-annonces.mjs";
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
// État du prix (lib/statut-prix) : mêmes critères pour la carte, la fiche, la recherche, le rayon, les duels et les « dès … », sans regarder le magasin.
// Offre d'un autre magasin : son historique ne garde que les changements de prix. Les jours où le dernier prix a été revu sans changer sont rendus (trois au plus).
const ailleurs = (o: Offer) => { const l = (o.pts ?? []).filter((x) => !x[2]).map((x) => ({ d: x[0].slice(0, 10), p: x[1] })), f = l.at(-1); if (!f) return l;
  for (let k = 2; k >= 0; k--) { const d = new Date(jour(o.date) - k * J).toISOString().slice(0, 10); if (d > f.d) l.push({ d, p: f.p }); } return l; };
// Forte chute au prix que le marchand a annoncé par écrit (config/soldes-annonces.mjs) : confirmée dès le premier relevé. Les autres critères restent.
export const statutDe = (p: Product, o: Offer = best(p)) => statut({ annonce: o.own && annonce(p.id, o.price, o.date.slice(0, 10)), stock: o.stock, age: Math.round((dernier() - jour(o.date)) / J), jours: releves(p, o), prix: o.price, offres: offers(p).filter((x) => x.stock).length,
  historique: o.own ? propres(p).map((h) => ({ d: h.d, p: h.p })) : ailleurs(o) });
export const offreFiable = (p: Product, o: Offer = best(p)) => { const x = statutDe(p, o).statut; return x === "unique" || x === "plusieurs"; };
// Plus bas prix d'accroche d'une liste de fiches, ou null.
// Prix à confirmer : en stock, mais vu depuis trop peu de jours ou en chute d'un jour (lib/statut-prix). Ce n'est pas une propriété du magasin :
// le 1/01/2027, l'ancienne règle (« seule offre, chez bol ») classait « isolées » 23 627 fiches en stock sur 40 173.
export const isolee = (p: Product) => statutDe(p).statut === "a-confirmer";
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
