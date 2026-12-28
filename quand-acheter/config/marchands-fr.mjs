// Marchands français de la section quandacheter.com/fr/ : recherche d'un produit chez chacun.
// Programme accepté : mettre awin (identifiant du programme chez Awin) ou tag (Partenaires Amazon.fr), puis actif: true.
// Tant qu'un programme n'est pas accepté, le lien est un lien simple (rel nofollow), compté comme les autres clics.
// Candidatures et état : voir la note « Version France » dans le dépôt (quand-acheter/france/LISEZMOI.md).
export const AWIN_EDITEUR = 3171293;
// livre : pays où la boutique livre elle-même, d'après sa page de livraison ou ses CGV (tableau et sources : france/LISEZMOI.md).
// En cas de doute, le pays n'y est pas. Les boutiques qui livrent la Belgique apparaissent aussi dans « Comparer aussi » des fiches belges.
export const MARCHANDS_FR = [
  { id: "amazonfr", site: "https://www.amazon.fr/", nom: "Amazon.fr", recherche: (q) => `https://www.amazon.fr/s?k=${q}`, fiche: (asin) => `https://www.amazon.fr/dp/${asin}`, tag: "quandachete0c-21", actif: true, livre: ["FR", "BE"] },
  { id: "cdiscount", site: "https://www.cdiscount.com/", nom: "Cdiscount", recherche: (q) => `https://www.cdiscount.com/search/10/${q}.html`, awin: 6948, actif: false, livre: ["FR", "BE"] },
  { id: "fnac", site: "https://www.fnac.com/", nom: "Fnac", recherche: (q) => `https://www.fnac.com/SearchResult/ResultList.aspx?Search=${q}`, awin: 12665, actif: false, livre: ["FR"] },
  { id: "darty", site: "https://www.darty.com/", nom: "Darty", recherche: (q) => `https://www.darty.com/nav/recherche?text=${q}`, awin: 7735, actif: false, livre: ["FR"] },
  { id: "boulanger", site: "https://www.boulanger.com/", nom: "Boulanger", recherche: (q) => `https://www.boulanger.com/resultats?tr=${q}`, actif: false, livre: ["FR"] },
  { id: "ldlc", site: "https://www.ldlc.com/", nom: "LDLC", recherche: (q) => `https://www.ldlc.com/recherche/${q}/`, actif: false, livre: ["FR", "BE"] },
  { id: "manomano", site: "https://www.manomano.fr/", nom: "ManoMano", recherche: (q) => `https://www.manomano.fr/recherche/${q}`, awin: 17547, actif: false, livre: ["FR"] },
  { id: "backmarket", site: "https://www.backmarket.fr/fr-fr", nom: "Back Market", recherche: (q) => `https://www.backmarket.fr/fr-fr/search?q=${q}`, awin: 25197, actif: false, livre: ["FR"] },
  { id: "electrodepotfr", site: "https://www.electrodepot.fr/", nom: "Electro Dépôt", recherche: (q) => `https://www.electrodepot.fr/catalogsearch/result/?q=${q}`, actif: false, livre: ["FR"] },
  { id: "decathlon", site: "https://www.decathlon.fr/", nom: "Decathlon", recherche: (q) => `https://www.decathlon.fr/search?Ntt=${q}`, actif: false, livre: ["FR"] },
  { id: "rueducommerce", site: "https://www.rueducommerce.fr/", nom: "Rue du Commerce", recherche: (q) => `https://www.rueducommerce.fr/recherche/${q}/`, actif: false, livre: ["FR"] },
  // Effinity (programme « Costway - Standard & Network », accepté le 11/12/2026) : effi = id_compteur du lien de suivi.
  { id: "costway", site: "https://www.costway.fr/", nom: "Costway", recherche: (q) => `https://www.costway.fr/search/result/?q=${q}`, effi: 23355711, actif: true, livre: ["FR"] },
  { id: "ubaldi", site: "https://www.ubaldi.com/", nom: "Ubaldi", recherche: (q) => `https://www.ubaldi.com/recherche/?q=${q}`, actif: false, livre: ["FR"] },
  { id: "leroymerlin", site: "https://www.leroymerlin.fr/", nom: "Leroy Merlin", recherche: (q) => `https://www.leroymerlin.fr/resultats/?q=${q}`, actif: false, livre: ["FR"] },
  { id: "conforama", site: "https://www.conforama.fr/", nom: "Conforama", recherche: (q) => `https://www.conforama.fr/recherche-conforama/${q}`, actif: false, livre: ["FR"] },
];
// Quels marchands pour quel univers de rayon (src/lib/pays.ts, universDe). Fiche FR : tous ; fiche belge : ceux qui livrent la Belgique.
const TECH = ["amazonfr", "fnac", "darty", "boulanger", "cdiscount", "ldlc", "rueducommerce"];
export const PAR_UNIVERS = {
  tech: TECH, info: ["amazonfr", "ldlc", "fnac", "boulanger", "cdiscount", "rueducommerce"], mobile: ["amazonfr", "fnac", "boulanger", "backmarket", "cdiscount", "ldlc"],
  maison: ["amazonfr", "darty", "boulanger", "cdiscount", "fnac", "electrodepotfr", "ubaldi", "conforama"], brico: ["amazonfr", "manomano", "leroymerlin", "costway", "cdiscount"],
  meubles: ["amazonfr", "conforama", "costway", "cdiscount"], sport: ["amazonfr", "decathlon", "costway", "cdiscount"], jeux: ["amazonfr", "fnac", "cdiscount"],
  animaux: ["amazonfr", "costway", "cdiscount"], autre: ["amazonfr", "cdiscount", "fnac"],
};
// Lien de sortie : affilié si le programme est actif, sinon la recherche telle quelle. Le site n'affiche que les liens affiliés
// (estSuivi de config/merchants.mjs : src/lib/pays.ts, src/app/fr/commun.tsx).
// Sans requête : la page d'accueil du marchand. ref : référence du produit chez lui (ASIN d'Amazon, data/amazon.json), le lien mène alors à sa page.
export function lienFr(m, requete, ref) {
  const u = ref && m.fiche ? m.fiche(ref) : requete ? m.recherche(encodeURIComponent(requete).replace(/%20/g, "+")) : m.site;
  if (!m.actif) return { url: u, rel: "nofollow noopener" };
  if (m.tag) return { url: `${u}${u.includes("?") ? "&" : "?"}tag=${m.tag}`, rel: "sponsored nofollow noopener" };
  if (m.effi) return { url: `https://track.effiliation.com/servlet/effi.redir?id_compteur=${m.effi}&url=${encodeURIComponent(u)}`, rel: "sponsored nofollow noopener" };
  if (m.awin) return { url: `https://www.awin1.com/cread.php?awinmid=${m.awin}&awinaffid=${AWIN_EDITEUR}&ued=${encodeURIComponent(u)}`, rel: "sponsored nofollow noopener" };
  return { url: u, rel: "nofollow noopener" };
}
