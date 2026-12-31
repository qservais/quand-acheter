// Index de recherche compact : chaque produit est une ligne, les rayons, marques et débuts d'adresse d'image sont numérotés.
export type Ligne = [nom: string, slug: string, prix: number, rayon: number, stock: 0 | 1 | 2, img: string, via: string, marque: number, baisse: number, groupe?: string, base?: string];
// slugs : l'identifiant de chaque rayon, dans le même ordre que leurs noms.
export type Compact = { rayons: string[]; slugs: string[]; marques: string[]; lignes: Ligne[]; pages: { href: string; label: string; keys: string }[] };
export const IMG = ["https://image.coolblue.nl/300x300/products/", "https://media.s-bol.com/", "https://media.zooplus.com/bilder/", "https://www.mr-bricolage.be/", "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/", "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/", "https://media.os.fressnapf.com/products-v2/", "https://www.ikea.com/be/fr/images/products/", "https://media.s-bol.com/"];
export const racine = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
// « ~suffixe » : l'adresse commence par le nom.
export const court = (nom: string, slug: string) => { const r = `${racine(nom)}-`; return slug.startsWith(r) ? `~${slug.slice(r.length)}` : slug; };
export const long = (nom: string, s: string) => s[0] === "~" ? `${racine(nom)}-${s.slice(1)}` : s;
export const photoCourte = (u: string) => { const k = IMG.findIndex((x) => u.startsWith(x)); return k < 0 ? u : `${k}:${u.slice(IMG[k].length)}`; };
export const photo = (s: string) => /^\d:/.test(s) ? IMG[Number(s[0])] + s.slice(2) : s;
