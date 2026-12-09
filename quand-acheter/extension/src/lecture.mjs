// Lecture d'une page produit : code EAN et prix affiché, d'après les données structurées que le magasin publie pour les moteurs
// de recherche (JSON-LD schema.org Product), avec un repli sur les balises meta. Fonction pure : le script de contenu lui passe
// le texte des blocs JSON-LD, quelques balises meta et l'adresse de la page ; rien d'autre n'est lu.
import { ean13 } from "./commun.mjs";

const types = (x) => [].concat(x?.["@type"] ?? []);
// Tous les objets « Product » d'un bloc, y compris dans @graph, les variantes (ProductGroup.hasVariant) et mainEntity.
function produits(x, l = [], prof = 0) {
  if (!x || typeof x !== "object" || prof > 8) return l;
  if (Array.isArray(x)) { for (const y of x) produits(y, l, prof + 1); return l; }
  if (types(x).includes("Product")) l.push(x);
  for (const k of ["@graph", "hasVariant", "mainEntity", "itemOffered"]) if (x[k]) produits(x[k], l, prof + 1);
  return l;
}
// « 1.299,00 », « 1299.00 », 1299 → 1299 ; sinon null.
export function nombre(v) {
  if (typeof v === "number") return Number.isFinite(v) && v > 0 && v < 1e6 ? v : null;
  if (typeof v !== "string") return null;
  let t = v.replace(/[^\d.,]/g, "");
  if (t.includes(",") && t.includes(".")) t = t.lastIndexOf(",") > t.lastIndexOf(".") ? t.replace(/\./g, "").replace(",", ".") : t.replace(/,/g, "");
  else if (t.includes(",")) t = /,\d{3}$/.test(t) && !/^0,/.test(t) ? t.replace(/,/g, "") : t.replace(",", ".");
  const n = Number(t);
  return Number.isFinite(n) && n > 0 && n < 1e6 ? n : null;
}
// Code EAN d'un produit : gtin13, gtin, gtin12, gtin14, ean… (certains magasins rangent un code à 13 chiffres sous gtin8).
function eanDe(p) {
  for (const k of ["gtin13", "gtin", "ean", "gtin12", "gtin14", "gtin8"]) { const e = ean13([].concat(p[k] ?? [])[0]); if (e) return e; }
  return null;
}
// Prix d'un produit : offre en euros ; une fourchette (AggregateOffer de 9,95 à 168,95 €) n'est pas un prix.
function prixDe(p) {
  for (const o of [].concat(p.offers ?? [])) {
    if (!o || typeof o !== "object") continue;
    const devise = o.priceCurrency ?? [].concat(o.priceSpecification ?? [])[0]?.priceCurrency;
    if (devise && devise !== "EUR") continue;
    if (types(o).includes("AggregateOffer")) {
      const bas = nombre(o.lowPrice), haut = nombre(o.highPrice);
      if (bas && (!haut || haut - bas < 0.01)) return { prix: bas, dispo: o.availability };
      continue;
    }
    const x = nombre(o.price) ?? nombre([].concat(o.priceSpecification ?? [])[0]?.price);
    if (x) return { prix: x, dispo: o.availability };
  }
  return null;
}
const sansFin = (u) => String(u ?? "").split("#")[0].replace(/\/$/, "");

// { ean, prix, dispo } ou null si la page ne décrit pas un produit. blocs : textes des <script type="application/ld+json">,
// metas : { gtin, prix, devise } lus dans les balises meta / microdonnées, adresse : adresse de la page (jamais envoyée).
export function lireProduit({ blocs = [], metas = {}, adresse = "" }) {
  const l = [];
  for (const t of blocs) {
    if (!t || t.length > 2_000_000) continue;
    try { produits(JSON.parse(t), l); } catch { try { produits(JSON.parse(t.replace(/[\u0000-\u001f]+/g, " ")), l); } catch { /* bloc illisible */ } }
  }
  const avecEan = l.filter((p) => eanDe(p));
  // Plusieurs variantes (couleurs, tailles) : celle de l'adresse ouverte ; sans moyen de choisir, aucun code (on ne devine pas).
  let p = avecEan.length === 1 ? avecEan[0] : null;
  if (avecEan.length > 1) {
    const ici = sansFin(adresse), q = adresse.split("?")[1] ?? "";
    p = avecEan.find((x) => [x.url, x["@id"], x.offers?.url].some((u) => u && sansFin(u) === ici))
      ?? avecEan.find((x) => x.sku && q && new RegExp(`(^|[=&])${String(x.sku).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|&)`).test(q))
      ?? (new Set(avecEan.map(eanDe)).size === 1 ? avecEan[0] : null);
  }
  const base = p ?? (l.length === 1 ? l[0] : null);
  const ean = p ? eanDe(p) : ean13(metas.gtin);
  const offre = (base && prixDe(base)) ?? (!metas.devise || metas.devise === "EUR" ? (nombre(metas.prix) ? { prix: nombre(metas.prix) } : null) : null);
  if (!ean && !offre && !base) return null;
  return { ean: ean ?? null, prix: offre?.prix ?? null, dispo: typeof offre?.dispo === "string" ? offre.dispo.replace(/^https?:\/\/schema\.org\//, "") : null };
}
