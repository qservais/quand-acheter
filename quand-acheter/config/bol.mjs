// Rayons alimentés par le catalogue bol : les produits les plus populaires de catégories bol (API Marketing Catalog, /products/lists/popular).
// Lus par scripts/bol.mjs à travers notre /api/bol?rayon=…&cat=…, qui détient les identifiants bol et compte les appels.
// Un fichier par famille de rayons dans config/bol-rayons/. Chaque rayon du site :
//   cats   : catégories bol (le numéro de l'adresse bol.com/be/fr/l/<nom>/<numéro>/), en général 3 au plus (consoles : 5) ;
//   max    : fiches gardées par catégorie, les plus populaires d'abord (50 par page lue) ;
//   exclut : facultatif, expression testée sur le titre bol en français (accessoires, pièces, consommables du rayon) ;
//   min    : facultatif, prix plancher propre à bol (sinon le minPrice du rayon).
import techA from "./bol-rayons/tech-a.mjs";
import techB from "./bol-rayons/tech-b.mjs";
import gros from "./bol-rayons/gros.mjs";
import maison from "./bol-rayons/maison.mjs";
import autres from "./bol-rayons/autres.mjs";
import tendance from "./bol-rayons/tendance.mjs";
import mode from "./bol-rayons/mode.mjs";
import loisirs from "./bol-rayons/loisirs.mjs";
import bebeCuisine from "./bol-rayons/bebe-cuisine.mjs";
import { propre } from "./noms-nl.mjs";
export const RAYONS_BOL = {
  // Rayon venu uniquement de bol : la catégorie « Chariots de cuisine » (près de 500 produits), les 300 plus populaires.
  dessertes: { cats: ["30849"], max: 300 },
  ...techA, ...techB, ...gros, ...maison, ...autres, ...tendance, ...mode, ...loisirs, ...bebeCuisine,
};
const mots = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().split(/[^a-z0-9]+/).filter((x) => x.length > 2);
const COTES = /\d+(?:[.,]\d+)? ?x ?\d+(?:[.,]\d+)?(?: ?x ?\d+(?:[.,]\d+)?)? ?cm\b/i;
// Les vendeurs de bol empilent les mots-clés : « Desserte – Desserte de cuisine – Desserte de rangement – … – 134 x 46 x 92 cm – Zwart ».
// On garde chaque morceau qui apporte surtout des mots nouveaux : le texte jusqu'à 75 caractères, puis les cotes.
export function nomBol(titre) {
  const l = String(titre ?? "").replace(/\s+/g, " ").trim().split(/\s+[–—|-]\s+|\s*,\s+/).map((x) => x.trim()).filter(Boolean)
    // « Piscine Intex Swim Center 177 x 221 x 137 cm » : le nom et les cotes forment deux morceaux, sinon seul « 177 x 221 x 137 cm » resterait.
    .flatMap((s) => { const c = s.match(COTES)?.[0], r = c && s.replace(c, " ").replace(/\s+/g, " ").replace(/^[\s,:(-]+|[\s,:(-]+$/g, ""); return r && mots(r).length ? [r, c] : [s]; }), garde = [], vus = new Set();
  for (const s of l) {
    const m = mots(s), neufs = m.filter((x) => !vus.has(x)).length;
    // « Desserte » puis « Desserte de cuisine » : le second remplace le premier.
    const avant = garde.findIndex((g) => !COTES.test(g) && s.toLowerCase().startsWith(g.toLowerCase() + " "));
    if (COTES.test(s)) { if (garde.some((g) => COTES.test(g))) continue; garde.push(s); }
    else if (!m.length) continue;
    else if (avant >= 0) garde[avant] = s;
    else if (neufs / m.length > 0.5) garde.push(s);
    else continue;
    m.forEach((x) => vus.add(x));
  }
  const cg = garde.find((g) => COTES.test(g)), cotes = cg?.match(COTES)[0].replace(/\s*x\s*/gi, " x ").replace(/(\d)cm\b/i, "$1 cm"); let t = "";
  // Un morceau trop long est coupé au mot plutôt qu'écarté : « Desserte de cuisine, Chariot de service à 3 niveaux en acier… ».
  for (const s of garde) { if (s === cg) continue; const n = t ? `${t}, ${s}` : s; if (n.length > 75 && t) { const c = n.slice(0, 75).replace(/[\s,(]+\S*$/, ""); if (c.length - t.length > 12) t = c; break; } t = n; }
  if (t.length > 75) t = t.slice(0, 75).replace(/[\s,]+\S*$/, "");
  return propre(cotes ? (t && !t.includes(cotes) ? `${t}, ${cotes}` : t || cotes) : t);
}
