// Prix du jour en 64 paquets (/api/prix/<k>.json), rangés par empreinte de l'adresse du produit (même calcul que /api/fiches).
// Lus par le navigateur (pastille de « Mes produits », « Depuis votre dernière visite »), par scripts/alertes.mjs (e-mails)
// et par le Worker (notifications). Entrée : adresse → [prix, en stock (0|1), vraie baisse en % (0 sinon), rayon].
export const PAQUETS = 64;
export function paquet(slug) { let h = 0; for (let i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) >>> 0; return h % PAQUETS; }
// Une baisse qui mérite d'être signalée : le site la compte comme vraie baisse (au plus bas connu et au moins 5 % sous le prix habituel,
// voir off() dans src/lib/collections.ts) et le prix est sous celui de référence (au moment du suivi, ou de la dernière alerte)
// d'au moins 1 % et 0,50 €. Même règle pour la pastille, les e-mails et les notifications.
export const aSignaler = (ref, e) => !!e && e[1] === 1 && e[2] >= 5 && ref > 0 && e[0] <= ref - Math.max(0.5, ref * 0.01);
