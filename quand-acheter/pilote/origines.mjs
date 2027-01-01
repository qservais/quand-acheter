// Ventes par provenance : « version.zone.page » posé au clic par public/clics.js et rendu par Awin (clickRef) et bol (subid) avec la vente.
// Des nombres de ventes seulement. « inconnue » : vente d'un lien sans provenance (avant le 1/01/2027, script non chargé, lien copié).
const VERSIONS = { b: "be", f: "fr", n: "nl" };
export const origine = (ref) => { const m = /^([bfn])\.([a-z0-9-]{1,24})\.(.+)$/.exec(String(ref ?? "")); return m ? { version: VERSIONS[m[1]], zone: m[2], page: m[3] } : null; };
export function origines(couples) {
  const o = { parVersion: {}, parZone: {}, inconnue: 0 };
  for (const [ref, n] of couples) { const x = origine(ref); if (!x) { o.inconnue += n; continue; } o.parVersion[x.version] = (o.parVersion[x.version] ?? 0) + n; o.parZone[x.zone] = (o.parZone[x.zone] ?? 0) + n; }
  return o;
}
