import { SITE_URL } from "../../config/site.mjs";
import type { Product } from "./data";
import { ean, IKEA, liensBoutiques, nomCourt } from "./pays";
import type { Verdict } from "./score";
export type Quote = { slug: string; name: string; image: string | null; category: string; price: number; change: number; changePct: number; label: string; tone: Verdict["tone"] };
// Variation entre les deux derniers relevés.
export function quote(p: Product & { v: Verdict }): Quote {
  const a = p.history.filter((h) => !h.a).at(-2)?.p ?? p.v.current, change = Math.round((p.v.current - a) * 100) / 100;
  return { slug: p.slug, name: p.name, image: p.image, category: p.category, price: p.v.current, change, changePct: a ? (change / a) * 100 : 0, label: p.v.label, tone: p.v.tone };
}
// Le code-barres, quand il est connu, mène au bon modèle.
// Marchands où vérifier le prix à la main tant que nous ne le relevons pas.
// Jeux dématérialisés : seul Steam vend cette version. Animaux, bricolage, dessertes, jouets, mode, bébé et cuisine : pas de magasin d’électronique.
const ZOO = new Set(["dessertes", "parfums", "coffrets-parfum", "coffrets-beaute", "coffrets-gourmands", "montres", "valises", "poussettes", "sieges-auto", "babyphones", "poeles-casseroles", "fitness", "lego", "cartes-pokemon", "cartes-magic", "cartes-lorcana", "cartes-yu-gi-oh", "cartes-dragon-ball", "cartes-one-piece", "cartes-star-wars", "jeux-de-societe", "puzzles", "coffrets-de-jeu", "litieres-chat", "bacs-litiere", "fontaines-distributeurs", "arbres-chat", "croquettes-chat", "croquettes-chien", "patees-chat", "couchages-animaux", "transport-animaux", "perceuses-visseuses", "scies-ponceuses", "tondeuses-gazon", "outils-jardin", "compresseurs", "echelles", "poeles", "piscines"]);
export const sansBol = (cat: string) => cat === "jeux-pc";
// livre : pays livrés (france/LISEZMOI.md). Amazon.com.be ne livre pas la France. Puis les boutiques françaises qui livrent la Belgique (src/lib/pays.ts).
export const elsewhere = (name: string, gtin?: string | null, cat = "") => { if (cat === "jeux-pc" || IKEA.has(cat)) return []; const q = encodeURIComponent(ean(gtin) ?? nomCourt(name)); return [
  { name: "Bol", aff: true, url: `https://partner.bol.com/click/click?p=2&t=url&s=1565503&f=TXL&url=${encodeURIComponent(`https://www.bol.com/be/fr/s/?searchtext=${q}`)}&name=fiche`, livre: ["BE"] },
  { name: "Amazon.com.be", aff: true, url: `https://www.amazon.com.be/s?k=${encodeURIComponent(nomCourt(name))}&tag=quandacheter-21`, livre: ["BE"] },
  { name: "MediaMarkt", aff: false, url: `https://www.mediamarkt.be/fr/search.html?query=${q}`, livre: ["BE"] },
  { name: "Alternate", aff: false, url: `https://www.alternate.be/listing.xhtml?q=${q}`, livre: ["BE"] },
  ...liensBoutiques(name, gtin, cat, "BE"),
].filter((x) => !ZOO.has(cat) || x.aff); };
// JSON-LD : « < » échappé, un nom de produit ne peut pas fermer la balise script.
// Vanden Borre : vignette de 300 px dans les listes, grande image sur la fiche.
export const set = (u: string) => u.includes("/500x500/") ? `${u.replace("/500x500/", "/300x300/")} 300w, ${u} 500w` : undefined;
export const crumbs = (...l: [string, string?][]) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: ([["Accueil", "/"], ...l] as [string, string?][]).map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, ...(path ? { item: SITE_URL + path } : {}) })) });
export const itemList = (name: string, l: [string, string][]) => ({ "@context": "https://schema.org", "@type": "ItemList", name, numberOfItems: l.length, itemListElement: l.map(([n, path], i) => ({ "@type": "ListItem", position: i + 1, name: n, url: SITE_URL + path })) });
export const ldJson = (x: unknown) => JSON.stringify(x).replace(/</g, "\\u003c");
// Formateur créé une seule fois (une date invalide donne « Invalid Date », comme toLocaleDateString).
const DATE = new Intl.DateTimeFormat("fr-BE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export const date = (d: string) => { const x = new Date(d); return isNaN(+x) ? "Invalid Date" : DATE.format(x); };
