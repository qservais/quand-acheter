// Ordre d'affichage des magasins d'une fiche. Un partenaire (lien affilié) en stock passe en tête
// s'il coûte au plus 5 % de plus que le moins cher ; au-delà, l'ordre des prix reste.
export const ECART = 0.05;
type O = { price: number; stock: boolean; store?: boolean; aff?: boolean };
export function vitrine<T extends O>(l: T[]): T[] {
  const tri = [...l].sort((a, b) => Number(b.stock) - Number(a.stock) || Number(!!b.store) - Number(!!a.store) || a.price - b.price || Number(!!b.aff) - Number(!!a.aff));
  const min = tri.find((o) => o.stock)?.price; if (min == null) return tri;
  const avant = (o: T) => o.stock && !!o.aff && o.price <= min * (1 + ECART) + 0.005;
  return [...tri.filter(avant), ...tri.filter((o) => !avant(o))];
}
