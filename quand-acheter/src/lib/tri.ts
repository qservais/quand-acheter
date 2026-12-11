// Rang de chaque fiche d'un rayon pour un tri (components/Sort.tsx, style.order) : 0 pour la première, à égalité dans l'ordre de la page.
// Le rang plutôt que le prix arrondi : 179,99 € et 180,00 € avaient le même order, et la carte à 180,00 € pouvait passer devant.
// Une valeur absente (NaN) va à la fin. Testé par tests/tri.test.mjs.
export function rangs(o: number[]): number[] {
  const v = o.map((x) => (Number.isFinite(x) ? x : Infinity)), r = new Array<number>(o.length);
  v.map((_, i) => i).sort((a, b) => (v[a] < v[b] ? -1 : v[a] > v[b] ? 1 : a - b)).forEach((k, i) => { r[k] = i; });
  return r;
}
