// bol attache parfois un code-barres à l'annonce d'un autre produit : un pull Penn Ink sous le code d'une batterie, un téléviseur sous celui d'un MacBook
// (audit V3, 1/01/2027 : 8 fiches sur 34 620). Deux conditions ensemble : aucun mot commun entre la fiche et les adresses bol, et une adresse qui nomme
// un type de produit étranger au rayon. Sans mot commun seul, 160 fiches sortiraient, presque toutes justes (« Brother DR1050 », « 71L, 3650W »).
import { categorize } from "../config/categories.mjs";
const plat = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
// Couleurs, matières et mots de liaison, en français et en néerlandais : partagés par des produits sans rapport.
const VIDES = new Set("noir noire blanc blanche zwart zwarte wit witte gris grise grijs bleu blauw rouge rood vert groen rose roze beige brun marron bruin black white silver argent zilver pour voor avec met sans zonder les des une the van een and inclus inclusief set pieces delig stuks watt tres haute qualite electrique elektrische dimensions taille maat size couleur kleur".split(" "));
const mots = (s) => [...new Set(plat(s).split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !/^\d+(cm|mm|w|v|l|kg|g|ml)?$/.test(w) && !VIDES.has(w)))];
const proches = (a, b) => a === b || (a.length > 4 && b.length > 4 && (b.startsWith(a.slice(0, 5)) || a.includes(b) || b.includes(a)));
// Types que categorize ne range pas, ou seulement dans une langue : [mots, rayons où ils sont chez eux].
const TYPES = [
  [/\b(sweat|hoodie|sweater|pull|trui|shirt|jeans?|broek|pantalon|robe|jurk|schoen(en)?|chaussures?|jas|veste)\b/, []],
  [/\b(essieu|cric|krik|assteun(en)?)\b/, []],
  [/\b(canapes?|hoekbank(en)?)\b/, ["canapes"]],
  [/kookpla(at|ten)\b/, ["taques", "cuisinieres"]],
];
const nomAdresse = (u) => /^https:\/\/www\.bol\.com\/.*?\/p\/([^/?#]+)/.exec(u ?? "")?.[1]?.replace(/-/g, " ") ?? "";
/** @param r fiche (name, brand, category) ; adresses : toutes les adresses bol connues du code-barres (fiche, offre, flux). Une seule qui convient suffit. */
export function autreProduit(r, adresses) {
  const l = adresses.map(nomAdresse).filter(Boolean); if (!l.length) return false;
  const nom = mots(`${r.name} ${r.brand ?? ""}`), colle = nom.join(""), annonce = mots(l.join(" "));
  if (annonce.some((a) => nom.some((n) => proches(n, a)) || (a.length > 4 && colle.includes(a)))) return false;
  const rayons = l.map((s) => categorize(s)).filter(Boolean);
  if (rayons.includes(r.category)) return false;
  const types = TYPES.filter(([re]) => l.some((s) => re.test(s)));
  // Un sac ou un filtre est nommé d'après son appareil (« Roomba vuilafvoerzakken ») : seul un type étranger à tout appareil le contredit.
  return types.length ? !types.some(([, chezEux]) => chezEux.includes(r.category)) : rayons.length > 0 && !/^(sacs|filtres|cartouches)-/.test(r.category);
}
