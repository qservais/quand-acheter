// Index de recherche compact : chaque produit est une ligne, les rayons, marques et débuts d'adresse d'image sont numérotés.
export type Ligne = [nom: string, slug: string, prix: number, rayon: number, stock: 0 | 1 | 2, img: string, via: string, marque: number, baisse: number, groupe?: string, base?: string];
// slugs : l'identifiant de chaque rayon, dans le même ordre que leurs noms.
// v : empreinte du catalogue, la même dans /api/codes.json.
export type Compact = { v: string; rayons: string[]; slugs: string[]; marques: string[]; lignes: Ligne[]; pages: { href: string; label: string; keys: string }[] };
// Codes-barres (sans zéros de tête, séparés par des virgules) et références du fabricant (séparées par « | »), dans l'ordre des lignes de l'index.
export type Codes = { v: string; eans: string; refs: string };
export const IMG = ["https://image.coolblue.nl/300x300/products/", "https://media.s-bol.com/", "https://media.zooplus.com/bilder/", "https://www.mr-bricolage.be/", "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/", "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/", "https://media.os.fressnapf.com/products-v2/", "https://www.ikea.com/be/fr/images/products/", "https://media.s-bol.com/"];
export const racine = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
// « ~suffixe » : l'adresse commence par le nom ; « 24~suffixe » : elle en partage les 24 premiers caractères (adresse figée, nom corrigé depuis).
export const court = (nom: string, slug: string) => { const r = `${racine(nom)}-`; if (slug.startsWith(r)) return `~${slug.slice(r.length)}`; let n = 0; while (n < r.length && r[n] === slug[n]) n++; return n > 3 ? `${n}~${slug.slice(n)}` : slug; };
export const long = (nom: string, s: string) => { const k = s.indexOf("~"); return k < 0 ? s : k === 0 ? `${racine(nom)}-${s.slice(1)}` : `${racine(nom)}-`.slice(0, Number(s.slice(0, k))) + s.slice(k + 1); };
export const photoCourte = (u: string) => { const k = IMG.findIndex((x) => u.startsWith(x)); return k < 0 ? u : `${k}:${u.slice(IMG[k].length)}`; };
export const photo = (s: string) => /^\d:/.test(s) ? IMG[Number(s[0])] + s.slice(2) : s;
