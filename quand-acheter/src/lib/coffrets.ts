// Coffrets cadeaux (/idees-cadeaux/coffrets/) : les fiches suivies dont le nom dit « coffret », « gift set », « cadeauset »… ou un pack console + jeu.
// Rien n'est inventé : le type vient du rayon de la fiche et de son nom, le public seulement du rayon (jouets et LEGO : enfants). Prix et verdict : ceux de la fiche.
import { live, withVerdict } from "./data";
import { buyable, noel, order, price, solo, type Item } from "./collections";
// Une page n'existe qu'à partir de 4 coffrets en stock ; elle n'est proposée à Google qu'à partir de 8 (comme lib/pas-cher).
const PAGE = 4, MIN = 8;
// Le nom dit coffret ou set cadeau (fiches en français, en néerlandais ou en anglais chez bol).
const COFFRET = /coffret|gift ?(?:set|box|edition)|giftset|geschenk ?(?:set|doos|box)|cadeau ?(?:set|doos|box|bundel)|set cadeau|[ée]dition cadeau|beauty set/i;
// Faux coffrets : boîtes de rangement, présentoirs, recharges, calendriers de l'Avent.
const FAUX = /rangement|opberg|pr[ée]sentoir|display|recharge|refill|navulling|calendrier|advent/i;
// Cartes : les coffrets officiels (coffret dresseur d'élite, collections, pokébox, bundle Magic) ; pas les boîtes de boosters, decks ni éditions japonaises ou chinoises.
const CARTES = /coffret|gift|cadeau|elite trainer box|\betb\b|premium collection|special collection|\bcollection\b|\bex box\b|\btin\b|set de collectionneur/i;
const PAS_CARTES = /booster ?box|boosterbox|booster display|japan|japon|chin|\bcn\b|starter|deck(?! crafter)|checklane|guide|\bcgg\b|\bpsa\b/i;
// Au-delà, des boîtes de collection à prix de spéculation, pas des idées cadeaux.
const MAX_CARTES = 300;
const SOIN = new Set(["brosses-a-dents", "rasoirs", "epilateurs", "seche-cheveux", "soin-visage", "parfums", "masques-led", "massage"]);
const JOUETS = new Set(["lego", "coffrets-de-jeu", "jeux-de-societe", "puzzles"]);
const PHOTO = new Set(["appareils-instantanes", "imprimantes-photo"]);
const OUTILS = new Set(["perceuses-visseuses", "scies-ponceuses"]);
const RAYONS_CARTES = ["cartes-pokemon", "cartes-magic", "cartes-lorcana", "cartes-yu-gi-oh", "cartes-dragon-ball", "cartes-one-piece", "cartes-star-wars"];
export type Type = { id: string; slug: string; nom: string; h1: string; cats: string[]; test: (p: Item) => boolean };
// Dans l'ordre d'affichage. slug : adresse de la page du type (si assez de coffrets).
export const TYPES: Type[] = [
  { id: "cartes", slug: "cartes-a-collectionner", nom: "Cartes à collectionner", h1: "Coffrets de cartes à collectionner", cats: RAYONS_CARTES,
    test: (p) => RAYONS_CARTES.includes(p.category) && (CARTES.test(p.name) || p.category === "cartes-magic" && /\bbundle\b/i.test(p.name)) && !PAS_CARTES.test(p.name) && price(p) <= MAX_CARTES },
  { id: "jouets", slug: "lego-et-jouets", nom: "LEGO et jouets", h1: "Coffrets LEGO et jouets", cats: [...JOUETS], test: (p) => JOUETS.has(p.category) && COFFRET.test(p.name) },
  // Parfum : le rayon des coffrets parfum, et les coffrets du rayon parfums.
  { id: "parfum", slug: "parfum", nom: "Parfum", h1: "Coffrets parfum", cats: ["coffrets-parfum", "parfums"],
    test: (p) => p.category === "coffrets-parfum" || p.category === "parfums" && COFFRET.test(p.name) },
  { id: "soin", slug: "soin-et-beaute", nom: "Soin et beauté", h1: "Coffrets soin et beauté", cats: ["coffrets-beaute", ...SOIN],
    test: (p) => p.category === "coffrets-beaute" || SOIN.has(p.category) && COFFRET.test(p.name) },
  { id: "gourmands", slug: "gourmands", nom: "Gourmands", h1: "Coffrets gourmands : chocolat et thé", cats: ["coffrets-gourmands"], test: (p) => p.category === "coffrets-gourmands" },
  // Appareil photo instantané avec ses films : le nom doit le dire.
  { id: "photo", slug: "photo-instantanee", nom: "Photo instantanée", h1: "Coffrets photo instantanée", cats: [...PHOTO],
    test: (p) => PHOTO.has(p.category) && (COFFRET.test(p.name) || /everything box|\bbox\b|(?:pack|bundel|bundle).*(?:film|photo|feuille|foto)|\+\s*\d+\s*(?:film|feuille)|\+ pack de films/i.test(p.name)) },
  // Console vendue avec un jeu : pas les packs de manettes, d'objets virtuels ou de lunettes.
  { id: "consoles", slug: "packs-console", nom: "Packs console + jeu", h1: "Packs console + jeu", cats: ["consoles"], test: (p) => p.category === "consoles" && /\bpack (?!nintendo\b|avec\b)|\bbundel\b|\bbundle\b|\s\+\s|inclut le jeu/i.test(p.name) && !/lunettes|xr\b|dualsense|manette|controller|v-bucks|cosm[ée]tique/i.test(p.name) },
  // Outil livré en coffret ou en kit, avec batterie : pas les machines nues ni les jeux d'accessoires.
  { id: "outils", slug: "outils", nom: "Outils", h1: "Coffrets d’outils", cats: [...OUTILS],
    test: (p) => OUTILS.has(p.category) && /coffret|koffer|\bkit\b|\bset\b(?! de)|\bpack\b/i.test(p.name) && !/sans batter|zonder accu|corps|basic|body|accessoires|calendrier|advent/i.test(p.name) },
  { id: "cafe", slug: "cafe", nom: "Café", h1: "Coffrets café", cats: ["machines-a-cafe", "cafetieres"], test: (p) => (p.category === "machines-a-cafe" || p.category === "cafetieres") && COFFRET.test(p.name) },
];
export const typeDe = (p: Item) => FAUX.test(p.name) ? undefined : TYPES.find((t) => t.test(p));
// Public : seulement ce que dit le rayon (jouets et LEGO) ou le nom (« pour homme », « pour femme ») d'un soin.
export const publicDe = (p: Item): "enfants" | "homme" | "femme" | undefined => JOUETS.has(p.category) ? "enfants"
  : SOIN.has(p.category) || p.category === "coffrets-parfum" || p.category === "coffrets-beaute" ? (/\b(?:pour (?:homme|lui)|men|heren|mannen)\b/i.test(p.name) ? "homme" : /\b(?:pour (?:femme|elle)|women|dames|vrouwen)\b/i.test(p.name) ? "femme" : undefined) : undefined;
// Tranches de budget : bornes incluses en haut (« moins de 20 € » : jusqu'à 20 €).
export type Budget = { slug: string; a: number; b: number; short: string; h1: string };
export const BUDGETS: Budget[] = [
  { slug: "moins-de-20-euros", a: 0, b: 20, short: "Moins de 20 €", h1: "Coffrets cadeaux à moins de 20 €" },
  { slug: "entre-20-et-50-euros", a: 20, b: 50, short: "20 à 50 €", h1: "Coffrets cadeaux entre 20 et 50 €" },
  { slug: "entre-50-et-100-euros", a: 50, b: 100, short: "50 à 100 €", h1: "Coffrets cadeaux entre 50 et 100 €" },
  { slug: "plus-de-100-euros", a: 100, b: Infinity, short: "Plus de 100 €", h1: "Coffrets cadeaux à plus de 100 €" },
];
export type Page = { slug: string; path: string; h1: string; title: string; short: string; items: Item[]; ok: boolean; budget?: Budget; type?: Type };
// Adresse néerlandaise dans nl/textes.json (le second segment n’est pas traduit automatiquement).
export const RACINE = "/idees-cadeaux/coffrets/";
let cache: { tous: Item[]; pages: Page[]; accueil: Page } | null = null;
const calculer = () => cache ??= (() => {
  const tous = solo(live().map(withVerdict).filter((p) => buyable(p) && !!typeDe(p)).sort(order));
  const titre = (h1: string) => `${h1} : prix du jour en Belgique`;
  const accueil: Page = { slug: "", path: RACINE, h1: noel ? "Coffrets cadeaux de Noël" : "Coffrets cadeaux", title: noel ? "Coffrets cadeaux de Noël : prix du jour en Belgique" : "Coffrets cadeaux : prix du jour en Belgique", short: "Coffrets cadeaux", items: tous, ok: tous.length >= MIN };
  // Les pages budget existent toujours (adresses stables dans les deux langues) ; les pages par type, seulement avec assez de coffrets.
  const budgets = BUDGETS.map((b): Page => { const items = tous.filter((p) => price(p) > b.a && price(p) <= b.b); return { slug: b.slug, path: `${RACINE}${b.slug}/`, h1: b.h1, title: titre(b.h1), short: b.short, items, ok: items.length >= MIN, budget: b }; });
  const types = TYPES.map((t): Page => { const items = tous.filter((p) => typeDe(p) === t); return { slug: t.slug, path: `${RACINE}${t.slug}/`, h1: t.h1, title: titre(t.h1), short: t.nom, items, ok: items.length >= MIN, type: t }; }).filter((x) => x.items.length >= PAGE);
  return { tous, pages: [...budgets, ...types], accueil };
})();
export const coffrets = () => calculer().accueil;
export const pagesCoffrets = () => calculer().pages;
export const pageCoffrets = (slug: string) => pagesCoffrets().find((x) => x.slug === slug);
// Nombre de coffrets par type, dans l'ordre d'affichage (types sans coffret omis).
export const parType = () => TYPES.map((t) => ({ t, n: calculer().tous.filter((p) => typeDe(p) === t).length, page: pagesCoffrets().find((x) => x.type === t) })).filter((x) => x.n > 0);
