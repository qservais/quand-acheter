// IKEA : rayons suivis, reconnus dans l'adresse des fiches (/be/fr/p/gamme-type-couleurs-numéro/).
// [rayon, adresses retenues, adresses écartées, nombre de variantes gardées par gamme et type]
export const IKEA = [
  ["armoires-dressings", /^(pax|skytta)-|^[a-z]+(-[a-z]+)?-(combinaison-armoire|armoire-penderie)|^(brimnes|kleppstad|songesand|rakkestad|hauga|nordkisa|platsa|idanaes|hemnes|tonstad|gursken|vihals)-armoire/, /cadre-|element-|baguette|tringle|metod/, 25],
  ["canapes", /^[a-z]+-(canape|meridienne)/, /housse|coussin|pied/, 6],
  ["matelas", /^[a-z]+-matelas/, /housse/, 8],
  ["lits", /^[a-z]+-(cadre-de-lit|lit-|structure-de-lit)/, /lit-bebe|tiroir|sommier|pied/, 8],
  ["bureaux", /^[a-z]+-(bureau|chaise-de-bureau|fauteuil-de-bureau)/, /lampe|caisson|tapis|accoudoir/, 8],
];
// Rayon d'une adresse de fiche, ou null.
export function rayonIkea(u, compte) {
  const s = u.replace(/.*\/p\//, "").replace(/-s?\d{8}\/?$/, "");
  for (const [cat, oui, non, max] of IKEA) if (oui.test(s) && !non.test(s)) { const g = cat + s.split("-").slice(0, 3).join("-"); compte[g] = (compte[g] ?? 0) + 1; return compte[g] <= max ? cat : null; }
  return null;
}
