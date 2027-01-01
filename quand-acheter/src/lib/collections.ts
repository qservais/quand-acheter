import { category, deal, eur, inStock, live, navCategories, withVerdict } from "./data";
import { marqueDe } from "./marque";
import { best, offers } from "./offers";
import { split } from "./title";
import { MERCHANTS } from "../../config/merchants.mjs";
import { chefs } from "./variantes";
export type Item = ReturnType<typeof withVerdict>;
export type Collection = { slug: string; kind: "budget" | "cadeau" | "envie" | "marque"; path: string; title: string; h1: string; short: string; cat?: string; cats?: string[]; ton?: number; max?: number; items: Item[]; ok: boolean };
export const slugify = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[’']/g, "-").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const price = (p: Item) => best(p).price;
const buyable = (p: Item) => best(p).stock;
export const off = (p: Item) => { const d = deal(p, 2); return d && price(p) <= d.low * 1.005 ? d.off : 0; };
// D'abord les vraies promos, puis du moins cher au plus cher.
export const order = (a: Item, b: Item) => Number(buyable(b)) - Number(buyable(a)) || off(b) - off(a) || price(a) - price(b);
// Une seule couleur par modèle et par prix.
export const solo = (l: Item[]) => { l = chefs(l); const seen = new Set<string>(); return l.filter((p) => { const k = `${split(p.name).base}|${(p.name.match(/\d+\s?(?:Go|To|mm)/gi) ?? []).join()}`.toLowerCase(); return !seen.has(k) && !!seen.add(k); }); };
const all = () => live().map(withVerdict);
// Une marque, une page : « Asus » et « ASUS », « DeLonghi » et « De’Longhi », les gammes (« Royal Canin Size ») avec leur marque.
const GAMME: Record<string, string> = { soundcorebyanker: "soundcore", ecovacsrobotics: "ecovacs", royalcaninbreed: "royalcanin", royalcanincarenutrition: "royalcanin", royalcaninsize: "royalcanin", royalcaninveterinarydiet: "royalcanin", almonature70g: "almonature", hillsprescriptiondiet: "hills", hillsscienceplan: "hills", elemgardentechnic: "elem", escalopro: "escalo", stanleyfatmax: "stanley" };
const NOM: Record<string, string> = { asus: "Asus", blackdecker: "Black+Decker", ecovacs: "Ecovacs", karcher: "Kärcher", delonghi: "De’Longhi", insta360: "Insta360", royalcanin: "Royal Canin", almonature: "Almo Nature", hills: "Hill’s", soundcore: "Soundcore", hyperx: "Hyper X" /* adresse en ligne : /marque/hyper-x/ */ };
// Marchands dont le flux remplit d’un coup des rayons entiers (creerDans : DreamLand, LG, Acer).
const FLUX_ENTIERS = new Set((MERCHANTS as { id: string; creerDans?: RegExp }[]).filter((m) => m.creerDans).map((m) => m.id));
export const cle = (b: string) => { const k = b.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, ""); return GAMME[k] ?? k; };
export const nomMarque = (b: string) => NOM[cle(b)] ?? b.trim();
const BUDGETS: Record<string, number[]> = { smartphones: [200, 300, 400, 500, 800], televiseurs: [500, 800, 1000, 1500], "ordinateurs-portables": [500, 800, 1000, 1500], "ecouteurs-casques": [100, 150, 200], tablettes: [300, 500, 800], "montres-connectees": [200, 300, 500], ecrans: [200, 300, 500], "aspirateurs-robots": [300, 500, 800], "aspirateurs-balais": [300, 500], "appareils-photo": [500, 1000], "machines-a-cafe": [150, 300, 500], "friteuses-air": [100, 150], enceintes: [100, 200, 300], consoles: [300, 500], lego: [20, 50, 100], "cartes-pokemon": [20, 50], "jeux-de-societe": [20, 30, 50], puzzles: [15, 20], "coffrets-de-jeu": [20, 50], parfums: [30, 50, 100], montres: [50, 100, 200], "jeux-video": [30, 50], valises: [100, 200], poussettes: [300, 500], "sieges-auto": [200, 300], fitness: [300, 500] };
const GIFT = new Set(["ecouteurs-casques", "enceintes", "montres-connectees", "consoles", "tablettes", "friteuses-air", "machines-a-cafe", "appareils-photo", "smartphones", "liseuses", "appareils-instantanes", "lego", "cartes-pokemon", "cartes-magic", "cartes-lorcana", "cartes-yu-gi-oh", "cartes-dragon-ball", "cartes-one-piece", "cartes-star-wars", "jeux-de-societe", "puzzles", "coffrets-de-jeu", "parfums", "montres", "jeux-video", "babyphones"]);
// En novembre et jusqu’au 25 décembre, les pages cadeaux parlent de Noël (le site est reconstruit chaque jour).
export const noel = new Date().getUTCMonth() === 10 || (new Date().getUTCMonth() === 11 && new Date().getUTCDate() <= 25);
// Idées cadeaux variées : au plus 6 produits par rayon, dans l'ordre de la liste.
const mele = (l: Item[], max = 6) => { const n = new Map<string, number>(); return l.filter((p) => { const k = (n.get(p.category) ?? 0) + 1; n.set(p.category, k); return k <= max; }); };
// Idées cadeaux par envie : quelques rayons regroupés, une page chacune (/selection/idees-cadeaux-…/) et une tuile sur /idees-cadeaux/ (teinte t0…t7).
export const ENVIES = [
  { slug: "idees-cadeaux-gamers", short: "Pour les gamers", h1: "Idées cadeaux pour les gamers", cats: ["consoles", "jeux-video", "casques-gaming"], ton: 5 },
  { slug: "idees-cadeaux-fans-de-lego", short: "Pour les fans de LEGO", h1: "Idées cadeaux pour les fans de LEGO", cats: ["lego", "coffrets-de-jeu"], ton: 1 },
  { slug: "idees-cadeaux-collectionneurs", short: "Pour les collectionneurs", h1: "Idées cadeaux pour les collectionneurs de cartes", cats: ["cartes-pokemon", "cartes-lorcana", "cartes-magic", "cartes-yu-gi-oh", "cartes-dragon-ball", "cartes-one-piece", "cartes-star-wars"], ton: 4 },
  { slug: "idees-cadeaux-famille", short: "Pour jouer en famille", h1: "Idées cadeaux pour jouer en famille", cats: ["jeux-de-societe", "puzzles"], ton: 2 },
  { slug: "idees-cadeaux-melomanes", short: "Pour les mélomanes", h1: "Idées cadeaux pour les mélomanes", cats: ["ecouteurs-casques", "enceintes"], ton: 7 },
  { slug: "idees-cadeaux-maison", short: "Pour la maison", h1: "Idées cadeaux pour la maison et la cuisine", cats: ["machines-a-cafe", "friteuses-air", "robots-patissiers", "robots-cuisine"], ton: 6 },
  { slug: "idees-cadeaux-montres", short: "Au poignet", h1: "Idées cadeaux : montres et montres connectées", cats: ["montres-connectees", "montres"], ton: 3 },
  { slug: "idees-cadeaux-photographes", short: "Pour les photographes", h1: "Idées cadeaux pour les photographes", cats: ["appareils-photo", "appareils-instantanes", "drones"], ton: 0 },
  { slug: "idees-cadeaux-lecteurs", short: "Pour les lecteurs", h1: "Idées cadeaux pour les lecteurs", cats: ["liseuses", "tablettes"], ton: 2 },
  { slug: "idees-cadeaux-soin-de-soi", short: "Pour prendre soin de soi", h1: "Idées cadeaux pour prendre soin de soi", cats: ["parfums", "soin-visage", "coffrets-parfum", "coffrets-beaute"], ton: 4 },
];
let cache: Collection[] | null = null;
export const collections = (): Collection[] => cache ??= (() => {
  const ps = all(), out: Collection[] = [];
  for (const [cat, steps] of Object.entries(BUDGETS)) { const c = category(cat); if (!c) continue; const mine = ps.filter((p) => p.category === cat && buyable(p));
    for (const max of steps) { const items = solo(mine.filter((p) => price(p) <= max).sort(order)); if (!items.length) continue; const ok = items.length >= 4 && items.length <= solo(mine).length * 0.95;
      // Au moins un article en vraie baisse (5 % ou plus) : le titre parle de promos, comme les recherches « promo / soldes / pas cher ».
      const n = c.name.toLowerCase(), mx = max.toLocaleString("fr-BE"); /* « 1 000 € » : séparateur des milliers */ out.push({ slug: `${cat}-moins-de-${max}-euros`, kind: "budget", path: `/selection/${cat}-moins-de-${max}-euros/`, title: facts(items).low.length ? `${c.name} pas cher à moins de ${mx} € : promos et prix du jour` : `${c.name} à moins de ${mx} € : prix du jour en Belgique`, h1: `${c.name} à moins de ${mx} €`, short: `Moins de ${mx} €`, cat, max, items, ok }); if (!n) break; } }
  for (const max of [20, 30, 50, 100, 150, 200, 300, 500]) { const items = mele(solo(ps.filter((p) => GIFT.has(p.category) && buyable(p) && price(p) <= max && price(p) >= max * 0.35).sort(order))).slice(0, 48); if (!items.length) continue;
    out.push({ slug: `idees-cadeaux-moins-de-${max}-euros`, kind: "cadeau", path: `/selection/idees-cadeaux-moins-de-${max}-euros/`, title: noel ? `Idées cadeaux de Noël à moins de ${max} € en Belgique` : `Idées cadeaux à moins de ${max} € en Belgique`, h1: `Idées cadeaux à moins de ${max} €`, short: `Moins de ${max} €`, max, items, ok: items.length >= 6 }); }
  for (const e of ENVIES) { const cats = e.cats.filter((c) => category(c) && ps.some((p) => p.category === c)), items = mele(solo(ps.filter((p) => cats.includes(p.category) && buyable(p) && price(p) >= 8 && price(p) <= 600).sort(order)), 24).slice(0, 72);
    out.push({ slug: e.slug, kind: "envie", path: `/selection/${e.slug}/`, title: noel ? `${e.h1} : cadeaux de Noël au bon prix en Belgique` : `${e.h1} : au bon prix en Belgique`, h1: e.h1, short: e.short, cats, ton: e.ton, items, ok: items.length >= 6 }); }
  const by = new Map<string, Item[]>(), noms = new Map<string, Map<string, number>>();
  for (const p of ps) { const k = cle(p.brand ?? ""); if (!k) continue; by.set(k, [...(by.get(k) ?? []), p]); const n = noms.get(k) ?? new Map(); n.set(p.brand!.trim(), (n.get(p.brand!.trim()) ?? 0) + 1); noms.set(k, n); }
  // Fiches sans marque (bol) : rattachées à la marque qui ouvre leur nom, si elle a déjà sa liste. Sinon la carte d'un modèle annonçait « dès 1 255 € » sur la page
  // de la marque et « dès 1 067 € » dans le rayon. Les seuils d'existence de la page (4 fiches, 5 en stock) restent comptés sur les fiches à marque : aucune page nouvelle.
  const marquees = new Map([...by].map(([k, l]) => [k, l.length] as const));
  // Ouverture aux moteurs : une fiche vendue par un seul de ces marchands ne compte pas, sinon 120 pages de marques de jouets s'ouvriraient le même jour (essai du 1/01/2027). La page existe, fermée.
  const comparees = new Map([...by].map(([k, l]) => [k, l.filter((p) => inStock(p) && (!FLUX_ENTIERS.has(p.merchant) || p.category.startsWith("cartes-") /* déjà suivies avant : /marque/pokemon/ reste ouverte */ || offers(p).filter((o) => o.stock).length > 1)).length] as const));
  for (const p of ps) { if (p.brand) continue; const k = cle(marqueDe(p)); if (k && by.has(k)) by.get(k)!.push(p); }
  for (const [k, l] of by) { const b = NOM[k] ?? [...noms.get(k)!].toSorted((x, y) => y[1] - x[1])[0][0]; const items = solo(l.toSorted(order)); if (marquees.get(k)! < 4) continue; out.push({ slug: slugify(b), kind: "marque", path: `/marque/${slugify(b)}/`, title: `${b} Belgique : prix, promos et soldes`, h1: b, short: b, items, ok: comparees.get(k)! >= 5 && items.length >= 5 }); }
  return out;
})();
export const kind = (k: Collection["kind"]) => collections().filter((c) => c.kind === k && c.ok);
export function facts(items: Item[]) {
  const here = items.filter(buyable), ps = here.map(price).sort((a, b) => a - b), low = here.filter((p) => off(p) >= 0.05).sort((a, b) => off(b) - off(a)), cheap = here.toSorted((a, b) => price(a) - price(b))[0];
  return { here, min: ps[0], max: ps.at(-1), median: ps[Math.floor(ps.length / 2)], low, cheap, top: low[0], off };
}
// Même produit, prix différents selon le marchand. Une offre à plus de PLAFOND fois la moins chère est une erreur de relevé
// (un lave-linge à 545,74 € « contre 949 000,00 € ») ou un autre article : elle ne sert pas de comparaison.
const PLAFOND = 3;
export type Gap = { p: Item; from: ReturnType<typeof offers>[number]; to: ReturnType<typeof offers>[number]; gap: number; pct: number; n: number };
let g0: Gap[] | null = null;
export const gaps = (): Gap[] => g0 ??= all().flatMap((p): Gap[] => { const s = offers(p).filter((o) => o.stock), bas = Math.min(...s.map((o) => o.price)), l = s.filter((o) => o.price <= bas * PLAFOND); if (l.length < 2) return []; const from = l[0], to = l.at(-1)!, gap = Math.round((to.price - from.price) * 100) / 100; return gap >= 5 && gap / to.price >= 0.03 ? [{ p, from, to, gap, pct: gap / to.price, n: l.length }] : []; }).sort((a, b) => b.gap - a.gap);
export const gapList = (n: number) => { const seen = new Set<string>(); return gaps().filter((x) => { const k = split(x.p.name).base; return !seen.has(k) && !!seen.add(k); }).slice(0, n); };
export const catChips = () => navCategories;
export { price, buyable, eur };
