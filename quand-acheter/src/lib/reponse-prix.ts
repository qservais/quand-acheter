// Phrase-réponse des pages « Quand acheter » : date, prix le plus bas en stock et magasin, plus bas de la famille et écart. Rien que des données de la page,
// aucune saison. Sans import : lue telle quelle par tests/reponse-prix.test.mjs. Prix et dates arrivent déjà écrits (eur, date) ; ratio = prix du jour / plus bas.
// Au-delà d'ANORMAL fois le plus bas connu de la famille, un prix ne fait pas un « dès … » (page, accroche) et la phrase le dit.
export const ANORMAL = 1.5;
export type Reponse = { un: string; jour: string; offre?: { prix: string; magasin: string; modele: string }; isolee?: { prix: string; magasin: string };
  plancher?: { prix: string; jour: string; archive: boolean; ratio?: number }; dernier?: { prix: string; magasin: string; modele: string; jour: string }; enStock?: number };
export function reponse({ un, jour, offre, isolee, plancher, dernier, enStock }: Reponse): string {
  if (!offre && !dernier) return "";
  const tete = offre ? `Au ${jour}, le prix neuf le plus bas en stock en Belgique pour ${un} est ${offre.prix} chez ${offre.magasin} (${offre.modele}).`
    : `Au ${jour}, QuandAcheter ne relève, en neuf, aucune offre fiable en stock chez les magasins suivis pour ${un}. Dernier prix relevé : ${dernier!.prix} chez ${dernier!.magasin} (${dernier!.modele}), le ${dernier!.jour}.`;
  const note = offre && isolee ? ` Une annonce isolée, écartée, démarre à ${isolee.prix} chez ${isolee.magasin}.` : "";
  // Un plus bas au-dessus du prix du jour ne se dit pas (lib/offers, plusBas) ; un prix d'archive n'est pas un relevé du site.
  const k = offre ? plancher?.ratio : undefined, pc = k === undefined ? 0 : Math.round((k - 1) * 100);
  // Sans plus bas à citer, la phrase garde un second chiffre de la page : le nombre de fiches en stock (« En stock »).
  if (!plancher || pc < 0) return tete + note + (offre && enStock ? ` Nombre de fiches produit en stock dans la famille : ${enStock}.` : "");
  const bas = plancher.archive ? ` Le plus bas prix connu pour la famille est ${plancher.prix} (archive du ${plancher.jour})` : ` Le plus bas prix relevé pour la famille est ${plancher.prix} le ${plancher.jour}`;
  // Jugé « anormalement haut » seulement face à l'un de nos relevés : une archive ancienne (PS5 à 349 € en novembre 2025) ne suffit pas à qualifier le prix conseillé du jour.
  const haut = k !== undefined && k > ANORMAL ? (plancher.archive ? "" : ", un prix anormalement haut par rapport au plus bas relevé") : "";
  return tete + note + bas + (k === undefined ? "." : pc < 1 ? " : le prix du jour est à ce niveau." : ` : le prix du jour est ${pc} % au-dessus${haut}.`);
}
