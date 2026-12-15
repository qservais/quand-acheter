// Ordre d'affichage des magasins d'une fiche : les offres rémunérées (lien de suivi, voir config/merchants.mjs, lienRemunere) d'abord,
// en stock d'abord, de la moins chère à la plus chère ; puis les autres (sans lien). Le premier est le bouton d'achat principal.
export const ECART = 0.05;
type O = { price: number; stock: boolean; store?: boolean; aff?: boolean; url?: string };
const paye = (o: O) => !!o.aff && o.url !== "";
export function vitrine<T extends O>(l: T[]): T[] {
  return [...l].sort((a, b) => Number(paye(b)) - Number(paye(a)) || Number(b.stock) - Number(a.stock) || Number(!!b.store) - Number(!!a.store) || a.price - b.price);
}
