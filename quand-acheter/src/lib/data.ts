import fs from "node:fs";
import path from "node:path";
import { CATEGORIES } from "../../config/categories.mjs";
import { MERCHANTS, PAS_EN_FRANCE, SEULS_FR } from "../../config/merchants.mjs";
import { SELLERS } from "../../config/sellers.mjs";
import { SEULS_NL } from "../../config/langues.mjs";
import { propre } from "../../config/noms-nl.mjs";
import { verdict, type Verdict } from "./score";
import { PAYS } from "./pays-site";

export type Point = { d: string; p: number; s: number; a?: 1 }; // a: prix archivé
export type Product = {
  id: string; slug: string; merchant: string; url: string; category: string; name: string;
  brand: string | null; image: string | null; gtin: string | null; firstSeen: string; lastSeen: string; history: Point[]; seenAt?: string; doubt?: number; doubtDay?: string;
};
export type Category = { slug: string; name: string; one: string; bestMonths: number[]; why: string; minPrice: number };

const DIR = path.join(process.cwd(), "data", "products");
let cache: Product[] | null = null;

// Forte hausse pas encore confirmée : on l'affiche quand même, pour ne jamais annoncer un ancien prix plus bas. Une forte baisse attend la confirmation.
const pending = (p: Product): Product => { const l = p.history?.at(-1); return l && p.doubt && p.doubtDay && p.doubt > l.p && p.doubt < l.p * 4 && p.doubtDay >= l.d ? { ...p, history: [...p.history.filter((h) => h.d !== p.doubtDay), { d: p.doubtDay, p: p.doubt, s: l.s }] } : p; };
// Anciens prix publics retrouvés dans les archives (scripts/archives.mjs), marqués a:1.
type Ancien = [string, number, number];
let an: Record<string, Ancien[]> | undefined;
export function anciens(k: string): Ancien[] {
  if (!an) try { an = JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "anciens.json"), "utf8")) as Record<string, Ancien[]>; } catch { an = {}; }
  return an[k] ?? [];
}
function avecAnciens(p: Product): Product {
  const l = anciens(p.id); if (!l.length || !p.history?.length) return p;
  const have = new Set(p.history.map((h) => h.d)); return { ...p, history: [...p.history, ...l.filter(([d]) => !have.has(d)).map(([d, x, s]) => ({ d, p: x, s, a: 1 as const }))].sort((a, b) => a.d.localeCompare(b.d)) };
}
// En rupture, un prix affiché très au-dessus de tous les précédents n'engage personne : on garde le dernier prix vu en stock.
function calme(p: Product): Product {
  let max = 0, last = 0; const history = p.history.map((h) => { if (!h.s && last && h.p > max * 1.4) return { ...h, p: last }; if (h.s) { last = h.p; max = Math.max(max, h.p); } return h; });
  return { ...p, history };
}
// Fiches France seulement (magasin qui ne livre pas la Belgique, config/merchants.mjs) : seulement dans la variante France (PAYS "FR").
// Ni fiche, ni rayon, ni plan du site, ni recherche, ni bonnes affaires, ni données de l'assistant ou de l'extension sur quandacheter.com et wanneerkopen.com.
// Vaut aussi pour leurs prix posés sur la fiche d'un autre magasin (src/lib/offers.ts).
// À l’inverse, les fiches bol (PAS_EN_FRANCE) ne sont que sur quandacheter.com et wanneerkopen.com.
const IMAGES_BLOQUEES = /^https:\/\/www\.costway\.fr\//;
export const surCeSite = (marchand: string) => PAYS === "FR" ? !PAS_EN_FRANCE.has(marchand) : !SEULS_FR.has(marchand);
export function allProducts(): Product[] {
  if (cache) return cache;
  const files = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((f) => f.endsWith(".json")) : [];
  // QA_LIMITE (vérification locale seulement, jamais en CI) : échantillon = tous les produits des rayons QA_RAYONS, plus un produit sur n ailleurs.
  const lim = Number(process.env.QA_LIMITE) || 0, pas = Math.max(1, Math.floor(files.length / (lim || 1))), qa = new Set((process.env.QA_RAYONS ?? "smartphones,consoles,jeux-video").split(","));
  const garde = (p: Product, i: number) => !lim || qa.has(p.category) || i % pas === 0;
  cache = files.map((f) => JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")) as Product).filter(garde).filter((p) => surCeSite(p.merchant))
    .map(avecAnciens)
    // Costway interdit l'affichage de ses photos hors de son site (Cross-Origin-Resource-Policy: same-origin) : fiche traitée comme sans photo plutôt qu'une image cassée.
    .map((p) => (p.image && IMAGES_BLOQUEES.test(p.image) ? { ...p, image: null } : p))
    .filter((p) => !SEULS_NL.has(p.merchant)).map((p) => calme(pending({ ...p, name: propre(p.name.replace(/\s+/g, " ")) })))
    .filter((p) => p.history?.length)
    .sort((a, b) => a.name.localeCompare(b.name, "fr"));
  return cache;
}
// Plus de prix depuis 10 jours : on n'affiche plus ce prix comme actuel.
export const stale = (p: Product) => Date.now() - Date.parse(p.lastSeen) > 10 * 864e5;
let vifs: Product[] | null = null;
export const live = () => vifs ??= allProducts().filter((p) => !stale(p));
export const inStock = (p: Product) => !!p.history.at(-1)?.s;
let parRayon: Map<string, Product[]> | null = null, parSlug: Map<string, Product> | null = null;
const rayon = (slug: string) => (parRayon ??= Map.groupBy(live(), (p) => p.category)).get(slug) ?? [];
// Seules les catégories qui ont des produits sont affichées.
export const categories = (CATEGORIES as unknown as Category[]).filter((c) => rayon(c.slug).length > 0);
// Rayons assez fournis pour la navigation ; les autres gardent leur page.
export const navCategories = categories.filter((c) => rayon(c.slug).length >= 4);
// Grandes familles de rayons, pour les menus.
const MAISON = new Set(["coffrets-gourmands", "machines-a-cafe", "friteuses-air", "robots-cuisine", "robots-patissiers", "blenders", "aspirateurs-robots", "aspirateurs-balais", "aspirateurs-traineaux", "nettoyeurs-sol", "centrales-vapeur", "climatiseurs", "deshumidificateurs", "purificateurs-air", "bouilloires", "grille-pain", "grills", "sorbetieres", "machines-eau-petillante", "cafetieres", "chauffages", "nettoyeurs-vapeur", "aspirateurs-main", "mixeurs", "machines-a-pain", "cuiseurs", "crepieres-gaufriers", "trancheuses", "balances-cuisine", "machines-a-coudre", "planches-repasser", "humidificateurs", "couvertures-chauffantes", "poeles", "sacs-aspirateur", "filtres-a-eau", "presse-agrumes", "lave-vitres", "poeles-casseroles"]), BRICO = new Set(["perceuses-visseuses", "scies-ponceuses", "compresseurs", "nettoyeurs-haute-pression", "echelles", "tondeuses-gazon", "outils-jardin", "barbecues", "piscines", "aspirateurs-eau"]), ANIMAUX = new Set(["litieres-chat", "bacs-litiere", "fontaines-distributeurs", "arbres-chat", "croquettes-chat", "croquettes-chien", "patees-chat", "couchages-animaux", "transport-animaux"]), SOIN = new Set(["brosses-a-dents", "rasoirs", "seche-cheveux", "epilateurs", "pese-personnes", "masques-led", "massage", "tensiometres", "soin-visage", "parfums", "coffrets-parfum", "coffrets-beaute"]);
const MEUBLES = new Set(["armoires-dressings", "canapes", "matelas", "lits", "bureaux", "dessertes"]);
const MODE = new Set(["montres", "valises"]), LOISIRS = new Set(["pianos-numeriques", "fitness"]), BEBE = new Set(["poussettes", "sieges-auto", "babyphones"]);
const JOUETS = new Set(["lego", "jeux-de-societe", "puzzles", "coffrets-de-jeu"]);
const TCG = new Set(["cartes-pokemon", "cartes-magic", "cartes-lorcana", "cartes-yu-gi-oh", "cartes-dragon-ball", "cartes-one-piece", "cartes-star-wars"]);
const GROS = new Set(["lave-linge", "seche-linge", "lave-linge-sechants", "lave-vaisselle", "refrigerateurs", "congelateurs", "fours", "micro-ondes", "cuisinieres", "taques", "hottes", "caves-a-vin"]);
const GROUPES = [["High-tech", (c: Category) => !MAISON.has(c.slug) && !GROS.has(c.slug) && !SOIN.has(c.slug) && !ANIMAUX.has(c.slug) && !BRICO.has(c.slug) && !MEUBLES.has(c.slug) && !JOUETS.has(c.slug) && !TCG.has(c.slug) && !MODE.has(c.slug) && !LOISIRS.has(c.slug) && !BEBE.has(c.slug)], ["Gros électroménager", (c: Category) => GROS.has(c.slug)], ["Maison et cuisine", (c: Category) => MAISON.has(c.slug)], ["Meubles", (c: Category) => MEUBLES.has(c.slug)], ["Soin et beauté", (c: Category) => SOIN.has(c.slug)], ["Bricolage et jardin", (c: Category) => BRICO.has(c.slug)], ["Animaux", (c: Category) => ANIMAUX.has(c.slug)], ["Jouets", (c: Category) => JOUETS.has(c.slug)], ["Cartes à collectionner (TCG)", (c: Category) => TCG.has(c.slug)], ["Bébé", (c: Category) => BEBE.has(c.slug)], ["Mode et accessoires", (c: Category) => MODE.has(c.slug)], ["Sport et loisirs", (c: Category) => LOISIRS.has(c.slug)]] as [string, (c: Category) => boolean][];
export const groups = GROUPES.map(([name, f]) => ({ name, list: navCategories.filter(f) })).filter((g) => g.list.length);
// La famille d'un rayon (« High-tech », « Meubles »…), même s'il a trop peu de produits pour figurer dans la navigation.
export const groupe = (slug: string) => { const c = category(slug); return c ? GROUPES.find(([, f]) => f(c))?.[0] ?? null : null; };
// Sous-catégories de chaque rayon, dans l'ordre d'affichage. Ce qui n'y figure pas tombe dans « Autres ».
const SOUS: Record<string, [string, string[]][]> = {
  "High-tech": [["Téléphonie", ["smartphones", "tablettes", "montres-connectees", "liseuses", "powerbanks", "telephones-fixes"]], ["Informatique", ["ordinateurs-portables", "ecrans", "pc-bureau", "imprimantes", "claviers-souris", "stockage", "routeurs", "cartes-memoire", "cartouches-encre"]], ["TV et son", ["televiseurs", "ecouteurs-casques", "barres-de-son", "enceintes", "projecteurs", "lecteurs-multimedia", "chaines-hifi", "platines-vinyles", "radios", "microphones"]], ["Jeux vidéo", ["consoles", "jeux-video", "casques-gaming"]], ["Photo et vidéo", ["appareils-photo", "objectifs", "appareils-instantanes", "imprimantes-photo", "drones"]], ["Maison connectée", ["maison-connectee", "cameras-surveillance", "securite-connectee"]], ["Mobilité", ["trottinettes", "gps"]]],
  "Gros électroménager": [["Lavage", ["lave-linge", "seche-linge", "lave-linge-sechants", "lave-vaisselle"]], ["Froid", ["refrigerateurs", "congelateurs", "caves-a-vin"]], ["Cuisson", ["fours", "micro-ondes", "cuisinieres", "taques", "hottes"]]],
  "Maison et cuisine": [["Café et boissons", ["machines-a-cafe", "cafetieres", "bouilloires", "machines-eau-petillante", "filtres-a-eau", "presse-agrumes"]], ["Préparation culinaire", ["friteuses-air", "robots-patissiers", "robots-cuisine", "blenders", "mixeurs", "grille-pain", "grills", "cuiseurs", "machines-a-pain", "sorbetieres", "crepieres-gaufriers", "trancheuses", "balances-cuisine"]], ["Casseroles et poêles", ["poeles-casseroles"]], ["Aspirateurs et nettoyage", ["aspirateurs-robots", "aspirateurs-balais", "aspirateurs-traineaux", "aspirateurs-main", "nettoyeurs-sol", "nettoyeurs-vapeur", "lave-vitres", "sacs-aspirateur"]], ["Linge et couture", ["centrales-vapeur", "planches-repasser", "machines-a-coudre"]], ["Chauffage et air", ["climatiseurs", "chauffages", "poeles", "deshumidificateurs", "purificateurs-air", "humidificateurs", "couvertures-chauffantes"]]],
  "Soin et beauté": [["Rasage et hygiène", ["brosses-a-dents", "rasoirs", "epilateurs"]], ["Cheveux et visage", ["seche-cheveux", "soin-visage", "masques-led"]], ["Parfums", ["parfums"]], ["Coffrets", ["coffrets-parfum", "coffrets-beaute"]], ["Santé et bien-être", ["pese-personnes", "tensiometres", "massage"]]],
  "Bricolage et jardin": [["Outillage", ["perceuses-visseuses", "scies-ponceuses", "compresseurs", "aspirateurs-eau", "echelles"]], ["Jardin et extérieur", ["tondeuses-gazon", "outils-jardin", "nettoyeurs-haute-pression", "barbecues", "piscines"]]],
  "Animaux": [["Nourriture", ["croquettes-chat", "croquettes-chien", "patees-chat"]], ["Litière", ["litieres-chat", "bacs-litiere"]], ["Accessoires", ["fontaines-distributeurs", "arbres-chat", "couchages-animaux", "transport-animaux"]]],
};
export const univers = groups.map((g) => { const s = SOUS[g.name] ?? [], vus = new Set(s.flatMap(([, l]) => l)), subs = s.map(([name, l]) => ({ name, list: l.map((x) => g.list.find((c) => c.slug === x)).filter((c) => !!c) })).filter((x) => x.list.length), reste = g.list.filter((c) => !vus.has(c.slug));
  return { name: g.name, subs: reste.length ? [...subs, { name: subs.length ? "Autres" : g.name, list: reste }] : subs }; });
export const category = (slug: string) => (CATEGORIES as unknown as Category[]).find((c) => c.slug === slug);
export const product = (slug: string) => (parSlug ??= new Map(allProducts().toReversed().map((p) => [p.slug, p]))).get(slug);
export const byCategory = (slug: string) => [...rayon(slug)];
export function merchant(id: string) { return MERCHANTS.find((m) => m.id === id)!; }
export const buyUrl = (p: Product) => merchant(p.merchant).affiliate(p.url);
// Partenaire : son lien porte notre identifiant d'affiliation (le lien construit diffère du lien d'origine).
const TEST = "https://exemple.be/p";
export const partenaire = (id: string) => { const m = MERCHANTS.find((x) => x.id === id); return !!m && m.affiliate(TEST) !== TEST; };
// Mêmes produits, ceux des partenaires d'abord (ordre conservé dans chaque groupe).
export const partenairesDabord = <T extends { merchant: string }>(l: T[]) => [...l.filter((p) => partenaire(p.merchant)), ...l.filter((p) => !partenaire(p.merchant))];
// Position du prix actuel par rapport aux prix connus, archives comprises : au moins 3 prix antérieurs, sur 2 mois différents.
export type Deal = { off: number; median: number; low: number; n: number; since: string };
export function deal(p: Product, min = 3): Deal | null {
  const lim = new Date(Date.now() - 548 * 864e5).toISOString().slice(0, 10), h18 = p.history.filter((h) => h.d >= lim), cur = p.history.at(-1)!, prev = h18.slice(0, -1), months = new Set(h18.map((h) => h.d.slice(0, 7)));
  if (stale(p) || !cur.s || prev.length < min || months.size < 2) return null;
  const a = prev.map((h) => h.p).sort((x, y) => x - y), k = a.length >> 1, median = a.length % 2 ? a[k] : (a[k - 1] + a[k]) / 2;
  return { off: 1 - cur.p / median, median, low: Math.min(...p.history.slice(0, -1).map((h) => h.p)), n: prev.length, since: h18[0].d };
}
const month = (d: string) => new Date(d).toLocaleDateString("fr-BE", { month: "long", year: "numeric", timeZone: "UTC" });
// Avant 14 jours de relevés, l'historique archivé suffit parfois à trancher.
function early(p: Product, v: Verdict): Verdict {
  const d = v.label === "Suivi récent" ? deal(p) : null; if (!d) return v.label === "Suivi récent" ? compare(p, v) : v;
  if (v.current <= d.low && d.off >= 0.05) return { ...v, label: "Prix bas", tone: "good", reason: `${Math.round(d.off * 100)} % sous le prix habituel des ${d.n} prix connus depuis ${month(d.since)}.` };
  if (v.current >= d.low * 1.1 && d.off <= -0.03) return { ...v, label: "Prix haut", tone: "wait", reason: `${Math.round((v.current / d.low - 1) * 100)} % au-dessus du plus bas connu (${eur(d.low)}).` };
  return compare(p, v);
}
// Prix du jour des autres magasins (en ligne, en stock, relevé depuis moins de 3 jours ; bol : son propre prix, pas celui d'un vendeur tiers).
type Brut = { p: number; s: number; d: string };
let autres: { o: Record<string, Record<string, Brut>>; b: Record<string, { v?: string; h?: [string, number][] }> } | null = null;
const lire = (f: string) => { try { return JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", f), "utf8")); } catch { return {}; } };
const frais = (d?: string) => !!d && Date.now() - Date.parse(d) < 3 * 864e5;
function moinsCher(p: Product): { price: number; name: string } | null {
  autres ??= { o: lire("offers.json").offers ?? {}, b: lire("bol.json") };
  const l = Object.entries(autres.o[p.id] ?? {}).filter(([id, o]) => o.s === 1 && o.p > 0 && frais(o.d) && surCeSite(id)).map(([id, o]) => ({ price: o.p, name: (SELLERS as { id: string; name: string }[]).find((s) => s.id === id)?.name ?? MERCHANTS.find((m) => m.id === id)?.name ?? id }));
  const b = autres.b[p.id], bp = b?.h?.at(-1)?.[1]; if (bp && frais(b?.v)) l.push({ price: bp, name: "Bol" });
  return l.sort((a, b) => a.price - b.price)[0] ?? null;
}
// Moins de 14 jours de relevés : les prix du jour des autres magasins suffisent à situer celui-ci.
function compare(p: Product, v: Verdict): Verdict {
  const o = moinsCher(p); if (!o) return v;
  if (o.price <= v.current * 0.95) return { ...v, label: "Moins cher ailleurs", tone: "ok", reason: `${eur(o.price)} chez ${o.name}, soit ${Math.round((1 - o.price / v.current) * 100)} % de moins.` };
  if (v.current <= o.price * 0.97) return { ...v, label: "Meilleur prix", tone: "good", reason: `${Math.round((1 - v.current / o.price) * 100)} % de moins que chez ${o.name} (${eur(o.price)}).` };
  return v;
}
// Un avis par produit, calculé une seule fois.
const avis = new WeakMap<Product, Product & { v: Verdict }>();
export function withVerdict(p: Product): Product & { v: Verdict } { let x = avis.get(p); if (!x) { x = juger(p); avis.set(p, x); avis.set(x, x); } return x; }
const juger = (p: Product): Product & { v: Verdict } => ({ ...p, v: stale(p) ? { ...verdict(own(p), category(p.category)), label: "Plus suivi", tone: "none", reason: "Prix plus disponible chez le marchand.", fakePromo: false }
  : !inStock(p) ? { ...verdict(own(p), category(p.category)), label: "Indisponible", tone: "none", reason: "Le marchand n’en a plus en stock.", fakePromo: false } : early(p, verdict(own(p), category(p.category))) });
const own = (p: Product) => { const h = p.history.filter((x) => !x.a); return h.length ? h : p.history; };
let m0: { lastRun?: string } | null = null;
export const meta = (): { lastRun?: string } => m0 ??= (() => { try { return JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "meta.json"), "utf8")); } catch { return {}; } })();
export const indexable = (p: Product) => !stale(p) && new Set(p.history.map((h) => h.d)).size >= 3;
// Formateurs créés une seule fois : toLocaleString en recrée un à chaque appel (lent sur des dizaines de milliers de pages).
const EUR = new Intl.NumberFormat("fr-BE", { style: "currency", currency: "EUR" }), EUR0 = new Intl.NumberFormat("fr-BE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
export const eur = (n: number) => EUR.format(n);
// Sans les centimes quand ils sont nuls.
export const rond = (n: number) => (Number.isInteger(n) ? EUR0.format(n) : eur(n));
export const MONTHS = ["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
