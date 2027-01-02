import { offreFr } from "../../config/langues.mjs";
import { offreNl } from "../../config/langues.mjs";
import fs from "node:fs";
import { statutDe } from "./prix-fiable";
import { best, offers, shops } from "./offers";
import { modele, repere, type Reference } from "./console-modele";
import path from "node:path";
import { CATEGORIES } from "../../config/categories.mjs";
import { estRemunere, lienRemunere, MERCHANTS, PAS_EN_FRANCE, SEULS_FR } from "../../config/merchants.mjs";
import { SELLERS } from "../../config/sellers.mjs";
import { SEULS_NL } from "../../config/langues.mjs";
import { couleursFr, motsFr, propre, virguleTete } from "../../config/noms-nl.mjs";
import { casse } from "./casse";
import { horsMarche, verdict, type Ailleurs, type Verdict } from "./score";
import { PAYS } from "./pays-site";
import { uneParSlug } from "./doublons";
import { lireJson } from "./lire-json";
import { reprendre, type Avant, type OffreBrute } from "./reprise";

export type Point = { d: string; p: number; s: number; a?: 1 }; // a: prix archivé
export type Product = {
  id: string; slug: string; merchant: string; url: string; category: string; name: string;
  brand: string | null; image: string | null; gtin: string | null; mpn?: string; firstSeen: string; lastSeen: string; history: Point[]; seenAt?: string; doubt?: number; doubtDay?: string; avant?: Avant;
};
export type Category = { slug: string; name: string; one: string; plur?: string; bestMonths: number[]; why: string; minPrice: number; ferme?: boolean };
// « des … » dans une phrase : le nom du rayon, sauf quand il n'est pas un pluriel (« Maison connectée » → « objets connectés »).
export const pluriel = (c: Category) => c.plur ?? c.name.toLowerCase();

const DIR = path.join(process.cwd(), "data", "products");
let cache: Product[] | null = null;

// Forte hausse pas encore confirmée : on l'affiche quand même, pour ne jamais annoncer un ancien prix plus bas. Une forte baisse attend la confirmation.
const pending = (p: Product): Product => { const l = p.history?.at(-1); return l && p.doubt && p.doubtDay && p.doubt > l.p && p.doubt < l.p * 4 && p.doubtDay >= l.d ? { ...p, history: [...p.history.filter((h) => h.d !== p.doubtDay), { d: p.doubtDay, p: p.doubt, s: l.s }] } : p; };
// Anciens prix publics retrouvés dans les archives (scripts/archives.mjs), marqués a:1.
type Ancien = [string, number, number];
let an: Record<string, Ancien[]> | undefined;
export function anciens(k: string): Ancien[] {
  an ??= lireJson<Record<string, Ancien[]>>(path.join(process.cwd(), "data", "anciens.json"), {});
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
// Titres français des vendeurs bol : couleurs restées en néerlandais traduites (config/noms-nl.mjs), et « Pack » devant un lot que seul le titre
// néerlandais de bol annonce (« PlayStation 5 Slim … » vendu « Bundel met 2 Dualsense » à 1 149,99 €) : sans ce mot, le lot passait pour la console seule
// et rejoignait ses versions (même nom de modèle). Titres néerlandais : data/nl.json, lu une fois.
let titresNl: Record<string, [string | null, string]> | null = null;
// Noms que bol ne donne qu'en néerlandais, traduits à la main : { id: [nom affiché sans traduction, nom français] }. Si bol change le nom, la traduction ne s'applique plus.
// Pour trouver les nouveaux : node scripts/noms-neerlandais.mjs
let nomsFr: Record<string, [string, string]> | null = null;
const LOT = /\b(?:bundel|bundle)\b/i, DIT_LOT = /\b(?:pack|lot|bundle|bundel|coffret|ensemble|avec|kit)\b|\+/i;
// Mauvaise traduction du magasin lui-même (« Ruine de Clydesdale » pour un cheval hongre, « ruin » en néerlandais) : même fichier, même garde-fou.
function nomVu(p: Product): string {
  nomsFr ??= lireJson<Record<string, [string, string]>>(path.join(process.cwd(), "config", "noms-fr.json"), {});
  const n = p.name.replace(/\s+/g, " "), tr = nomsFr![p.id]; return tr && tr[0] === n ? tr[1] : n;
}
function nomBol(p: Product): string {
  titresNl ??= lireJson<{ p?: Record<string, [string | null, string]> }>(path.join(process.cwd(), "data", "nl.json"), {}).p ?? {};
  nomsFr ??= lireJson<Record<string, [string, string]>>(path.join(process.cwd(), "config", "noms-fr.json"), {});
  const brut = virguleTete(couleursFr(p.name)), tr = nomsFr![p.id], n = tr && tr[0] === propre(brut) ? tr[1] : motsFr(propre(brut)), nl = titresNl![p.id]?.[0];
  return nl && LOT.test(nl) && !DIT_LOT.test(n) ? `Pack ${n}` : n;
}
// Magasin qui peut reprendre la fiche d'un autre (lib/reprise) : affilié, présent sur ce site, et qui livre la France sur la variante France.
// Import complet des flux de DreamLand, LG et Acer (creerDans), qui ne livrent pas la France : ces fiches n'y vont que si un autre magasin y livre le produit.
const belgeSeulement = (p: { merchant: string; firstSeen: string }, o?: Record<string, unknown>) => { const m = (MERCHANTS as { id: string; livre?: string[]; creerDans?: RegExp }[]).find((x) => x.id === p.merchant);
  return PAYS === "FR" && p.firstSeen >= "2027-01-02" && !!m?.creerDans && !m.livre?.includes("FR") && !Object.keys(o ?? {}).some(repreneurPermis); };
const repreneurPermis = (id: string) => { const m = (MERCHANTS as { id: string; livre?: string[] }[]).find((x) => x.id === id); return !!m && surCeSite(id) && estRemunere(id) && (PAYS !== "FR" || !!m.livre?.includes("FR")); };
export function allProducts(): Product[] {
  if (cache) return cache;
  const offresBrutes = lireJson<{ offers?: Record<string, Record<string, OffreBrute>> }>(path.join(process.cwd(), "data", "offers.json"), {}).offers ?? {};
  const files = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((f) => f.endsWith(".json")) : [];
  // QA_LIMITE (vérification locale seulement, jamais en CI) : échantillon = tous les produits des rayons QA_RAYONS, plus un produit sur n ailleurs.
  const lim = Number(process.env.QA_LIMITE) || 0, pas = Math.max(1, Math.floor(files.length / (lim || 1))), qa = new Set((process.env.QA_RAYONS ?? "smartphones,consoles,jeux-video").split(","));
  const garde = (p: Product, i: number) => !lim || qa.has(p.category) || i % pas === 0;
  cache = files.map((f) => JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")) as Product).filter(garde).filter((p) => surCeSite(p.merchant) && !belgeSeulement(p, offresBrutes[p.id]))
    .map(avecAnciens)
    // Costway interdit l'affichage de ses photos hors de son site (Cross-Origin-Resource-Policy: same-origin) : fiche traitée comme sans photo plutôt qu'une image cassée.
    .map((p) => (p.image && IMAGES_BLOQUEES.test(p.image) ? { ...p, image: null } : p))
    .filter((p) => !SEULS_NL.has(p.merchant)).map((p) => calme(pending({ ...p, name: casse(propre(p.merchant === "bol" ? nomBol(p) : nomVu(p))) })))
    .filter((p) => p.history?.length).map((p) => reprendre(p, offresBrutes[p.id], Date.now(), repreneurPermis, (o) => "urlFr" in p ? offreNl(o.u, o.n) : o.u))
    .sort((a, b) => a.name.localeCompare(b.name, "fr"));
  // Un relevé peut recréer une seconde fiche pour une adresse déjà prise : une seule est publiée, sans arrêter la construction.
  const { gardees, ecartees } = uneParSlug(cache);
  if (ecartees.length) console.warn(`[fiches] ${ecartees.length} adresse(s) portée(s) par deux fiches, la plus récemment relevée est gardée (scripts/vandenborre-doublons.mjs) : ${ecartees.slice(0, 5).map((p) => `${p.slug} (${p.id})`).join(", ")}${ecartees.length > 5 ? "…" : ""}`);
  cache = gardees;
  // Photo d'un partenaire affilié (bol, Coolblue…) plutôt que celle d'un magasin non partenaire, pour le même produit (même code EAN).
  const ean = (g: string | null) => (g && /^\d{8,14}$/.test(g) ? g.padStart(14, "0") : null), photo = new Map<string, string>();
  // Défini ici : allProducts() est appelé dès le chargement du module, avant `partenaire` plus bas.
  const aff = estRemunere;
  for (const p of cache) { const k = ean(p.gtin); if (k && p.image && aff(p.merchant) && !photo.has(k)) photo.set(k, p.image); }
  cache = cache.map((p) => { const k = aff(p.merchant) ? null : ean(p.gtin), im = k ? photo.get(k) : undefined; return im ? { ...p, image: im } : p; });
  // Fiche sans photo (fiche reprise d'un magasin retiré, en attente de sa photo) : la première de data/photos.json (scripts/photos.mjs), si elle y est.
  if (cache.some((p) => !p.image)) { const ph = lireJson<Record<string, unknown>>(path.join(process.cwd(), "data", "photos.json"), {});
    cache = cache.map((p) => { const l = p.image || IMAGES_BLOQUEES.test(p.url) ? null : ph[p.id]; return Array.isArray(l) && typeof l[0] === "string" ? { ...p, image: l[0] } : p; }); }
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
const JOUETS = new Set(["lego", "jeux-de-societe", "puzzles", "coffrets-de-jeu", "figurines", "poupees", "peluches", "vehicules-jouets", "jouets-eveil"]);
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
// Lien rémunéré vers la fiche du magasin, ou null : aucun lien sortant vers un magasin qui ne nous rémunère pas (règle unique : config/merchants.mjs, lienRemunere).
export const buyUrl = (p: Product): string | null => lienRemunere(p.merchant, offreFr(p.url));
// Partenaire : son lien est un vrai lien de suivi rémunéré.
export const partenaire = (id: string) => estRemunere(id);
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
type Bruts = { o: Record<string, Record<string, Brut>>; b: Record<string, { v?: string; h?: [string, number][] }> };
let autres: Bruts | null = null;
// Absent : {} ; présent mais illisible : la construction échoue (lib/lire-json).
const lire = <T>(f: string) => lireJson<T>(path.join(process.cwd(), "data", f), {} as T);
const frais = (d?: string) => !!d && Date.now() - Date.parse(d) < 3 * 864e5;
const bruts = (): Bruts => autres ??= { o: lire<{ offers?: Bruts["o"] }>("offers.json").offers ?? {}, b: lire<Bruts["b"]>("bol.json") };
const nomMagasin = (id: string) => (SELLERS as { id: string; name: string }[]).find((s) => s.id === id)?.name ?? MERCHANTS.find((m) => m.id === id)?.name ?? id;
// Magasin dont l'offre compte sur les pages de ce site : sur la variante France, seulement s'il livre la France (même règle que src/lib/fiche-pays.ts).
// (src/lib/pays.ts lit data.ts : sa règle « livre » est reprise ici plutôt qu'importée.)
const livreFr = (id: string) => !!([...MERCHANTS, ...SELLERS] as { id: string; livre?: string[] }[]).find((m) => m.id === id && m.livre)?.livre?.includes("FR");
const vendIci = (id: string) => surCeSite(id) && (PAYS !== "FR" || livreFr(id));
function moinsCher(p: Product): { price: number; name: string } | null {
  const a = bruts(), l = Object.entries(a.o[p.id] ?? {}).filter(([id, o]) => o.s === 1 && o.p > 0 && frais(o.d) && vendIci(id) && estRemunere(id)).map(([id, o]) => ({ price: o.p, name: nomMagasin(id) }));
  const b = a.b[p.id], bp = b?.h?.at(-1)?.[1]; if (bp && frais(b?.v) && vendIci("bol")) l.push({ price: bp, name: "Bol" });
  return l.sort((a, b) => a.price - b.price)[0] ?? null;
}
// Offre en stock la moins chère des autres magasins, avec les règles de la liste « Où l'acheter » de la fiche (src/lib/offers.ts : relevée depuis moins de 8 jours).
// C'est elle que la fiche montre en premier quand le magasin de la fiche est plus cher ou en rupture : l'avis la juge, pour ne pas contredire la page.
function enStockAilleurs(p: Product): { price: number; name: string } | null {
  const l = Object.entries(bruts().o[p.id] ?? {}).filter(([id, o]) => id !== p.merchant && o.s === 1 && o.p > 0 && Date.now() - Date.parse(o.d) < 8 * 864e5 && vendIci(id) && estRemunere(id)).sort((x, y) => x[1].p - y[1].p);
  return l.length ? { price: l[0][1].p, name: nomMagasin(l[0][0]) } : null;
}
// Moins de 14 jours de relevés : les prix du jour des autres magasins suffisent à situer celui-ci.
function compare(p: Product, v: Verdict): Verdict {
  const o = moinsCher(p); if (!o) return v;
  // Magasin de la fiche en rupture (ou qui ne livre pas ici) : jamais « Meilleur prix » pour lui.
  if (!(inStock(p) && vendIci(p.merchant))) return o.price <= v.current * 0.95 ? { ...v, label: "Moins cher ailleurs", tone: "ok", reason: `${eur(o.price)} chez ${o.name}, soit ${Math.round((1 - o.price / v.current) * 100)} % de moins.` } : v;
  if (o.price <= v.current * 0.95) return { ...v, label: "Moins cher ailleurs", tone: "ok", reason: `${eur(o.price)} chez ${o.name}, soit ${Math.round((1 - o.price / v.current) * 100)} % de moins.` };
  if (v.current <= o.price * 0.97) return { ...v, label: "Meilleur prix", tone: "good", reason: `${Math.round((1 - v.current / o.price) * 100)} % de moins que chez ${o.name} (${eur(o.price)}).` };
  return v;
}
// Un avis par produit, calculé une seule fois.
const avis = new WeakMap<Product, Product & { v: Verdict }>();
// Prix à confirmer (lib/statut-prix : vu depuis trop peu de jours, plus revu, ou tombé d'un coup la veille) : jamais d'avis favorable, partout à la fois
// (carte, fiche, rayon, recherche, tri « Bon moment d'abord »). Le critère ne regarde pas le magasin.
const RAISONS = { "chute-recente": "Ce prix est tombé d’un coup et n’a pas encore été relevé trois jours de suite : nous attendons de le revoir avant de dire que c’est le bon moment.", "peu-de-releves": "Ce prix est relevé depuis trop peu de jours pour dire que c’est le bon moment.", ancien: "Ce prix n’a plus été relevé depuis plusieurs jours : vérifiez-le chez le magasin." };
// Prix de chaque modèle de console en stock hors bol (lib/console-modele), lus une fois : chez bol, un revendeur à son plus bas peut rester 60 % au-dessus du marché.
let consoles: Reference[] | null = null;
const reperes = () => consoles ??= live().filter((p) => p.category === "consoles").flatMap((p) => { const m = modele(p.name); return m ? offers(p).filter((o) => o.stock && o.id !== "bol").map((o) => ({ modele: m, prix: o.price, chez: o.name })) : []; });
function confirmer(x: Product & { v: Verdict }): Product & { v: Verdict } { if (x.v.tone !== "good") return x; const r = x.category === "consoles" ? repere(x.name, best(x).price, reperes()) : null; if (r) return { ...x, v: horsMarche(x.v, r) }; const s = statutDe(x); return s.statut === "a-confirmer" && s.raison ? { ...x, v: { ...x.v, label: "Prix à confirmer", tone: "none", reason: RAISONS[s.raison] } } : x; }
export function withVerdict(p: Product): Product & { v: Verdict } { let x = avis.get(p); if (!x) { x = confirmer(juger(p)); avis.set(p, x); avis.set(x, x); } return x; }
// Avis sur le prix qu'on peut payer aujourd'hui sur ce site : celui du magasin de la fiche, ou l'offre en stock moins chère d'un autre magasin
// (celle que la fiche affiche « Le moins cher »). Historique complet, archives comprises, comme la jauge et la courbe de la fiche.
// « Indisponible » seulement quand aucun magasin ne l'a en stock.
// Plus bas relevé chez les autres magasins de la fiche : les mêmes points que basTous (lib/offers), celui que la carte et la fiche affichent.
const plancher = (p: Product) => { const l = shops(p).filter((x) => x.stock || (x as { store?: boolean }).store).flatMap((x) => x.pts.map((y) => y[1])).filter((n) => n > 0); return l.length ? Math.min(...l) : undefined; };
function juger(p: Product): Product & { v: Verdict } {
  const cat = category(p.category);
  if (stale(p)) return { ...p, v: { ...verdict(p.history, cat), label: "Plus suivi", tone: "none", reason: "Prix plus disponible chez le marchand.", fakePromo: false } };
  const ici = inStock(p) && vendIci(p.merchant), o = enStockAilleurs(p), last = p.history.filter((h) => !h.a).at(-1) ?? p.history.at(-1)!;
  const autre: Ailleurs | undefined = o && (!ici || o.price < last.p) ? { ...o, mag: merchant(p.merchant).name } : undefined;
  if (!inStock(p) && !autre) return { ...p, v: { ...verdict(p.history, cat), label: "Indisponible", tone: "none", reason: "Le marchand n’en a plus en stock.", fakePromo: false } };
  return { ...p, v: early(p, verdict(p.history, cat, autre, plancher(p))) };
}
let m0: { lastRun?: string } | null = null;
export const meta = (): { lastRun?: string } => m0 ??= lireJson<{ lastRun?: string }>(path.join(process.cwd(), "data", "meta.json"), {});
export const indexable = (p: Product) => !stale(p) && new Set(p.history.map((h) => h.d)).size >= 3;
// Formateurs créés une seule fois : toLocaleString en recrée un à chaque appel (lent sur des dizaines de milliers de pages).
const EUR = new Intl.NumberFormat("fr-BE", { style: "currency", currency: "EUR" }), EUR0 = new Intl.NumberFormat("fr-BE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
export const eur = (n: number) => EUR.format(n);
// Sans les centimes quand ils sont nuls.
export const rond = (n: number) => (Number.isInteger(n) ? EUR0.format(n) : eur(n));
export const MONTHS = ["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
