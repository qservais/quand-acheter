// Deux sites, un seul catalogue de prix : quandacheter.com (français) et wanneerkopen.com (néerlandais).
import { frNl, nomNl, propre } from "./noms-nl.mjs";
import CORRIGES from "./noms-nl.json" with { type: "json" };
import { COFFRETS, FAMILLES, GUIDES, RAYONS, SEGMENTS, TCG } from "./adresses-nl.mjs";
export const SITE_FR = "https://quandacheter.com", SITE_NL = "https://wanneerkopen.com";
// Les liens entre les deux sites ne s'affichent qu'une fois le second en ligne.
export const OUVERT = true;
// Magasins qui vendent en néerlandais. Mr Bricolage n'a pas de boutique néerlandophone ; Zooplus a la sienne (zooplus.nl, qui livre en Belgique).
// Brickworld : même boutique, en néerlandais sans « /fr/ » dans l'adresse ; nom néerlandais posé par son relevé (scripts/brickworld.mjs).
// Joybuy : fiches Apple de config/joybuy-fiches.mjs, page du magasin déjà en néerlandais.
export const MARCHANDS_NL = new Set(["coolblue", "vandenborre", "maxizoo", "steam", "zooplusnl", "ikea", "bol", "brickworld", "joybuy", "dreamland"]);
// Fiches relevées seulement pour le site néerlandais (noms déjà en néerlandais).
export const SEULS_NL = new Set(["zooplusnl"]);
const slugify = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/&/g, " ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
// Maxi Zoo, IKEA, bol, Brickworld et Joybuy : seulement les fiches dont le nom néerlandais est connu.
// DreamLand : nom et page néerlandais donnés par ses flux, tous les deux ; rien n'est deviné. Tant que l'un manque, la fiche n'est pas sur wanneerkopen.com.
const completNl = (p, db) => p.merchant !== "dreamland" || !!(db?.p?.[p.id]?.[0] && db.p[p.id][1]);
// Fiche construite sur wanneerkopen.com.
export const surSiteNl = (p, db) => MARCHANDS_NL.has(p.merchant) && (p.merchant !== "maxizoo" || !!db?.p?.[p.id]) && completNl(p, db);
export const enNeerlandais = (p, db) => surSiteNl(p, db) && (!["maxizoo", "ikea", "bol", "brickworld", "joybuy"].includes(p.merchant) || !!db?.p?.[p.id]);
// db : data/nl.json { p: { id: [nom publié ou null, chemin, adresse figée, origine du nom] } } ; les deux derniers seulement pour les noms retrouvés
// par scripts/noms-bol.mjs : la fiche garde l'adresse qu'elle avait avant.
// L'adresse se calcule sur le nom brut (une adresse publiée ne change pas) ; le nom affiché a une ponctuation propre.
const brut = (p, db) => SEULS_NL.has(p.merchant) ? p.name : db?.p?.[p.id]?.[0] || nomNl(p.name, p.merchant);
// Nom affiché : correction à la main (config/noms-nl.json, { id: [nom avant correction, nom] }), sinon mots français restants traduits (frNl). Jamais utilisé pour l'adresse.
export const nomDe = (p, db) => { const b = brut(p, db), c = CORRIGES[p.id]; if (c && c[0] === propre(b)) return c[1]; if (SEULS_NL.has(p.merchant) || p.merchant === "steam") return propre(b);
  return propre(frNl(db?.p?.[p.id]?.[0] ? b : nomNl(frNl(p.name, p.category, false), p.merchant), p.category)); };
export const slugDe = (p, db) => { const fige = db?.p?.[p.id]?.[2]; if (fige) return fige; const fin = p.slug.match(/-(s?\d{4,})$/)?.[0] ?? "", n = slugify(brut(p, db)); return brut(p, db) === p.name ? p.slug : n.endsWith(fin) ? n : n + fin; };
export function urlDe(p, db) {
  const c = db?.p?.[p.id]?.[1];
  if (p.merchant === "coolblue") return p.url.replace("/fr/produit/", "/nl/product/");
  if (p.merchant === "vandenborre" && c) return `https://www.vandenborre.be/${c}`;
  if (p.merchant === "maxizoo" && c) return `https://www.maxizoo.be/${c}`;
  if (p.merchant === "dreamland" && c) return `https://www.dreamland.be/${c}`;
  if (p.merchant === "ikea" && c) return `https://www.ikea.com/${c}`;
  // bol sans adresse néerlandaise dans data/nl.json : même page en néerlandais (bol garde l'identifiant numérique et redirige le reste du chemin).
  if (p.merchant === "bol") return c ? `https://www.bol.com/${c}` : offreNl(p.url);
  if (p.merchant === "steam") return `${p.url}?l=dutch`;
  if (p.merchant === "brickworld") return offreNl(p.url);
  return p.url;
}
// Page néerlandaise d'une offre. n : adresse donnée par le flux néerlandais du magasin (data/offers.json, scripts/awin-flux.mjs), qui fait foi. Sans elle,
// seulement les magasins dont l'adresse se déduit à coup sûr : Coolblue (même numéro), Lotana (son flux est en néerlandais), LEGO.com (seule la locale change).
export const offreNl = (u, n) => n || u.replace(/^https:\/\/fr\.alternate\.be\//, "https://www.alternate.be/").replace(/^https:\/\/www\.bol\.com\/be\/fr\//, "https://www.bol.com/be/nl/").replace(/^https:\/\/brickworld\.be\/fr\//, "https://brickworld.be/")
  .replace(/^https:\/\/www\.coolblue\.be\/fr\/produit\//, "https://www.coolblue.be/nl/product/").replace(/^https:\/\/www\.lotana\.be\/fr\//, "https://www.lotana.be/nl/")
  .replace(/(www\.lego\.com%252F)fr-be(%252Fproduct)/, "$1nl-be$2");
// Page française d'une offre : Coolblue donne parfois la page néerlandaise (produit absent de son flux français).
export const offreFr = (u) => u.replace(/^https:\/\/www\.coolblue\.be\/nl\/product\//, "https://www.coolblue.be/fr/produit/");
const inv = (o) => Object.fromEntries(Object.entries(o).map(([a, b]) => [b, a])), F = { vers: SEGMENTS, r: RAYONS, g: GUIDES, f: FAMILLES }, N = { vers: inv(SEGMENTS), r: inv(RAYONS), g: inv(GUIDES), f: inv(FAMILLES) };
const SEULES = new Set(["produits", "newsletter", "baisses", "barometre", "quand-acheter", "moins-cher", "soldes", "idees-cadeaux", "cuisine", "comparer", "marque", "guides", "calendrier", "ajouter", "confidentialite", "mentions-legales", "cyber-monday", "black-friday", "contact", "a-propos", "methodologie", "robot", "meilleur", "prochaines-sorties"]);
// « machines-a-cafe-entre-100-et-300-euros » <-> « koffiemachines-tussen-100-en-300-euro » ; « friteuses-air-pas-cher » <-> « airfryers-goedkoop ».
const tranche = (b, versNl, T) => { const pc = b.match(versNl ? /^(.+)-pas-cher$/ : /^(.+)-goedkoop$/), q = pc && T.r[pc[1]]; if (q) return versNl ? `${q}-goedkoop` : `${q}-pas-cher`; const m = b.match(versNl ? /^(.+)-entre-(\d+)-et-(\d+)-euros$/ : /^(.+)-tussen-(\d+)-en-(\d+)-euro$/), r = m && T.r[m[1]]; return r ? (versNl ? `${r}-tussen-${m[2]}-en-${m[3]}-euro` : `${r}-entre-${m[2]}-et-${m[3]}-euros`) : null; };
// Cartes à collectionner par jeu et format ou extension (src/lib/tcg-pages.ts) : adresse de l'autre langue, ou null. Les codes d'extension (one-piece-op-13) sont les mêmes dans les deux langues.
const TCG_FR = inv(TCG);
export const tcgVers = (b, versNl) => (versNl ? TCG : TCG_FR)[b] ?? (/^(?:one-piece|dragon-ball)-(?:op|eb|fb)-\d{2}$/.test(b) ? b : null);
// Même page dans l'autre langue, ou null si elle n'existe pas. rayonOk(slug français), fiche(slug) -> slug de l'autre langue ou null, soldesOk(slug de ce site) : l'autre site a aussi la page soldes de ce rayon ; tcgOk(slug de ce site) : idem pour une page de cartes à collectionner ; trancheOk(slug de ce site) : idem pour une page pas cher ou une fourchette de prix.
// Comparatifs « a-ou-b » (français) et « a-of-b » (néerlandais) : séparateur de chaque langue, pour bâtir l'adresse de la jumelle (src/lib/langue.ts).
export const OU = { fr: "-ou-", nl: "-of-" };
// Guides du site belge en français seulement (articles du silo soldes, src/lib/guides.ts) : pas de jumelle néerlandaise ni française (src/lib/france.ts).
export const GUIDES_FR = new Set(["acheter-decembre-ou-attendre-soldes", "soldes-ou-black-friday", "quoi-acheter-soldes-hiver", "tv-attendre-ces-nouveaux-modeles"]);
// Pages « quand acheter » du site belge en français seulement (silos TV et Apple, config/families.mjs « nl: false », et le hub Apple) : pas de jumelle néerlandaise.
// La jumelle France d'une famille est jugée à part (src/lib/france.ts, versFr). Vérifié à la construction par src/lib/families.ts.
export const FAMILLES_FR = new Set(["apple", "iphone-air", "macbook-air", "macbook-pro", "imac", "mac-mini", "ipad-air", "ipad-pro", "ipad-mini", "tv-43-pouces", "tv-50-pouces", "tv-55-pouces", "tv-65-pouces", "tv-75-pouces"]);
// Silo électroménager (src/lib/silo-electro.ts) : page d’entrée et nouvelles filles, sur le site belge seulement (ni jumelle France, src/lib/france.ts, ni néerlandaise).
export const QA_FR = new Set(["electromenager", "machine-a-cafe-philips", "machine-krups", "machine-sage", "airfryer-ninja", "robot-ecovacs", "aspirateur-rowenta", "aspirateur-balai-bosch"]);
// FAMILLES_FR est la seule liste des pages « quand acheter » absentes de wanneerkopen.com (familles, hreflang : autrePage ; src/lib/families.ts les retire du site néerlandais).
// Ajouts des autres silos : smartphones (Galaxy A, Xiaomi), électroménager (QA_FR), écouteurs.
for (const s of ["samsung-galaxy-a", "xiaomi", ...QA_FR, "airpods-pro", "airpods-max", "bose-quietcomfort", "galaxy-buds", "ecouteurs-jbl", "casque-sennheiser", "soundcore"]) FAMILLES_FR.add(s);
GUIDES_FR.add("ecouteurs-generation-precedente"); // article du silo écouteurs (src/lib/guides.ts)
// duel(slug de ce site) -> slug du même comparatif sur l'autre site, ou null ; bfOk(slug du magasin) : l'autre site a aussi la page Black Friday de ce magasin.
// Paire néerlandais ↔ France (src/lib/langue.ts) : accueil, pages d'un seul segment et fiches, sur l'adresse belge en français.
export const paireNlFr = (be) => be === "/" || /^\/[^/]+\/$/.test(be) || /^\/produit\/[^/]+\/$/.test(be);
export function autrePage(chemin, versNl, { rayonOk, fiche, soldesOk, tcgOk, trancheOk, duel, bfOk }) {
  if (chemin === "/") return "/"; const [a, b, c, d] = chemin.split("/").filter(Boolean), T = versNl ? F : N, fr = versNl ? a : (N.vers[a] ?? a), x = versNl ? (SEGMENTS[a] ?? a) : fr;
  // Coffrets cadeaux : l'accueil et les pages par budget (les pages par type dépendent des fiches de chaque langue : pas de lien).
  if (fr === "idees-cadeaux" && b && (versNl ? b : N.vers[b]) === "coffrets") { const k = c && (versNl ? COFFRETS : inv(COFFRETS))[c]; return d || c && !k ? null : `/${x}/${versNl ? SEGMENTS.coffrets : "coffrets"}/${k ? `${k}/` : ""}`; }
  if (c) return null;
  if (!b) return SEULES.has(fr) ? `/${x}/` : null;
  const s = fr === "meilleur-moment-pour-acheter" ? (rayonOk(versNl ? b : N.r[b] ?? b) ? T.r[b] ?? b : null) : fr === "quand-acheter" ? (FAMILLES_FR.has(versNl ? b : N.f[b] ?? b) ? null : T.f[b] ?? b) : fr === "guides" ? (GUIDES_FR.has(b) ? null : T.g[b] ?? b) : fr === "produit" ? fiche(b) : fr === "meilleur" ? (trancheOk?.(b) === false ? null : tranche(b, versNl, T)) ?? (tcgOk?.(b) ? tcgVers(b, versNl) : null) : fr === "soldes" ? (soldesOk?.(b) ? T.r[b] ?? b : null) : fr === "prochaines-sorties" ? T.r[b] ?? b : fr === "comparer" ? duel?.(b) ?? null : fr === "black-friday" ? (bfOk?.(b) ? b : null) : null;
  return s ? `/${x}/${s}/` : null;
}
