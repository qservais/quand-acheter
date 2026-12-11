// Règles partagées par l'extension Chrome et le site (fichiers /api/ext/, fabriqués au build par src/lib/extension.ts).
// Aucun import, aucune API de Node ni du navigateur : le même fichier tourne dans le service worker, dans le script de contenu
// (recopié sans les « export » par extension/construire.mjs) et dans Next.js.

// Magasins où l'extension s'active. cle : identifiant du produit lu dans l'adresse de la page (sans le reste de l'adresse),
// pour retrouver un produit sans code EAN. Les magasins sans « cle » ne sont reconnus que par le code EAN de la page.
export const MAGASINS = [
  { id: "coolblue", nom: "Coolblue", hotes: ["www.coolblue.be"], cle: (p) => p.match(/\/(?:produit|product)\/(\d+)/)?.[1] },
  // Pas de bol.com (comme Amazon) : les conditions d’affiliation bol (art. 3.8 u) interdisent un logiciel côté navigateur
  // qui pourrait s’attribuer des clics, or notre fiche porte des liens partenaires bol. bol reste comparé depuis les autres magasins.
  { id: "vandenborre", nom: "Vanden Borre", hotes: ["www.vandenborre.be"], cle: (p) => p.match(/^\/(?:fr|nl)\/[^/]+\/([^/]+)\/?$/)?.[1] },
  { id: "dreamland", nom: "DreamLand", hotes: ["www.dreamland.be"], cle: (p) => p.match(/\/(?:produits|producten)\/[^/]+\/(\d{6,})/)?.[1] },
  { id: "gomibo", nom: "Gomibo", hotes: ["www.gomibo.be"], cle: (p) => p.match(/^\/(?:fr|nl)\/([^/]+(?:\/[^/]+)?)\/?$/)?.[1] },
  { id: "alternate", nom: "Alternate", hotes: ["fr.alternate.be", "www.alternate.be"], cle: (p) => p.match(/\/html\/product\/(\d+)/)?.[1] },
  { id: "electrodepot", nom: "Electro Dépôt", hotes: ["www.electrodepot.be"], cle: (p) => p.match(/^\/(?:fr|nl)\/([^/]+)\.html$/)?.[1] },
  { id: "maxizoo", nom: "Maxi Zoo", hotes: ["www.maxizoo.be"], cle: (p) => p.match(/\/p\/[^/]*-(\d{5,})\/?$/)?.[1] },
  { id: "mrbricolage", nom: "Mr Bricolage", hotes: ["www.mr-bricolage.be"], cle: (p) => p.match(/\/(\d+)-[^/]+\.html$/)?.[1] },
  { id: "zooplus", nom: "Zooplus", hotes: ["www.zooplus.be"], cle: (p, q) => { const id = p.match(/\/shop\/p\/(\d+)/)?.[1]; const v = q.match(/[?&]activeVariant=([\d.]+)/)?.[1]; return id && (v ?? id); } },
  // Magasins que nous ne relevons pas : la page donne son prix et son code EAN, nos relevés donnent les autres prix.
  { id: "mediamarkt", nom: "MediaMarkt", hotes: ["www.mediamarkt.be"] },
  { id: "krefel", nom: "Krëfel", hotes: ["www.krefel.be"] },
  { id: "fnac", nom: "Fnac", hotes: ["www.fnac.be"] },
];
export const magasinDe = (hote) => MAGASINS.find((m) => m.hotes.includes(hote)) ?? null;

// Lien d'affiliation éventuel (Awin, bol partenaires) → adresse du magasin.
export function adresseNue(u) {
  try {
    const x = new URL(u);
    if (x.hostname === "www.awin1.com") return x.searchParams.get("ued") ?? u;
    if (x.hostname === "partner.bol.com") return x.searchParams.get("url") ?? u;
    return u;
  } catch { return u; }
}
// « coolblue:883646 » pour une page produit connue, sinon null.
export function cleAdresse(u) {
  try {
    const x = new URL(adresseNue(u)), m = magasinDe(x.hostname), k = m?.cle?.(decodeURIComponent(x.pathname), x.search);
    return k ? `${m.id}:${k.toLowerCase()}` : null;
  } catch { return null; }
}
// Empreinte FNV-1a sur 32 bits, en hexadécimal. Les deux premiers caractères désignent le paquet (256 paquets).
export function empreinte(t) {
  let h = 0x811c9dc5;
  for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, "0");
}
// Code EAN sur 13 chiffres (un UPC à 12 chiffres prend un 0 devant, un GTIN-14 commençant par 0 le perd).
export function ean13(x) {
  const d = String(x ?? "").replace(/\D/g, "");
  const e = d.length === 12 ? "0" + d : d.length === 14 && d[0] === "0" ? d.slice(1) : d;
  return e.length === 13 && !/^0+$/.test(e) ? e : null;
}
// Fichiers partagés, 256 de chaque sorte, de taille égale : rangés par début d'empreinte du code EAN ou de l'adresse.
// Chacun couvre des dizaines de produits et sert à tout le monde : le demander ne dit pas quel produit est regardé.
export const fichierEan = (e) => `/api/ext/e/${empreinte(e).slice(0, 2)}.json`;
export const fichierAdresse = (cle) => `/api/ext/u/${empreinte(cle).slice(0, 2)}.json`;
export const cleFichierAdresse = (cle) => empreinte(cle);

// Seuils : un autre magasin n'est signalé que s'il est moins cher d'au moins 1 % ET 1 €, en stock, avec un prix relevé il y a 4 jours au plus.
export const ECART_MIN_EUR = 1, ECART_MIN_PART = 0.01, AGE_MAX_JOURS = 4;
export const ecartMin = (prix) => Math.max(ECART_MIN_EUR, prix * ECART_MIN_PART);
// Âge d'un relevé en jours de calendrier (relevé d'aujourd'hui : 0).
const jours = (d, maintenant) => Math.round((Date.parse(new Date(maintenant).toISOString().slice(0, 10) + "T12:00:00Z") - Date.parse(d + "T12:00:00Z")) / 864e5);

// Entrée d'un fichier : [fiche sur quandacheter.com (slug), fiche sur wanneerkopen.com ("" sans page néerlandaise), vraie baisse en % (0 sinon), offres].
// Offre : [magasin, prix, stock (1 en stock, 0 non, 2 en magasin seulement), jour du relevé AAAA-MM-JJ].
// Rend { etat: "moins-cher", offre, ecart } ou { etat: "meilleur" } (aucun autre magasin assez moins cher), ou null sans prix de référence.
export function comparer(entree, magasin, prixPage, maintenant = Date.now()) {
  const offres = entree[3] ?? [];
  const ici = offres.find((o) => o[0] === magasin);
  const ref = prixPage > 0 ? prixPage : ici && ici[2] === 1 && jours(ici[3], maintenant) <= AGE_MAX_JOURS ? ici[1] : null;
  if (!ref) return null;
  const mieux = offres.filter((o) => o[0] !== magasin && o[2] === 1 && o[1] > 0 && jours(o[3], maintenant) <= AGE_MAX_JOURS && ref - o[1] >= ecartMin(ref) - 1e-9)
    .sort((a, b) => a[1] - b[1])[0];
  return mieux ? { etat: "moins-cher", offre: mieux, ecart: Math.round((ref - mieux[1]) * 100) / 100, ref } : { etat: "meilleur", ref };
}
// Montant à la belge : « 499 € », « 12,99 € ».
export const euros = (x) => (Number.isInteger(x) ? String(x) : x.toFixed(2).replace(".", ",")).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " €";
// Texte du badge sur l'icône : 4 caractères au plus (« −30€ », « −130 »).
export const badge = (ecart) => { const n = Math.round(ecart); const t = `−${n}€`; return t.length <= 4 ? t : `−${n}`.slice(0, 5); };
// Fiche du comparatif sur notre site, dans la langue du navigateur, marquée comme venue de l'extension (mesure des entrées, sans identifiant).
export const lienFiche = (entree, nl) => nl && entree[1] ? `https://wanneerkopen.com/product/${entree[1]}/?utm_source=extension` : `https://quandacheter.com/produit/${entree[0]}/?utm_source=extension`;
