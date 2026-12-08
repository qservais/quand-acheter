// Marchands français de la section quandacheter.com/fr/ : recherche d'un produit chez chacun.
// Programme accepté : mettre awin (identifiant du programme chez Awin) ou tag (Partenaires Amazon.fr), puis actif: true.
// Tant qu'un programme n'est pas accepté, le lien est un lien simple (rel nofollow), compté comme les autres clics.
// Candidatures et état : voir la note « Version France » dans le dépôt (quand-acheter/france/LISEZMOI.md).
export const AWIN_EDITEUR = 3171293;
export const MARCHANDS_FR = [
  { id: "amazonfr", site: "https://www.amazon.fr/", nom: "Amazon.fr", recherche: (q) => `https://www.amazon.fr/s?k=${q}`, tag: "quandachete0c-21", actif: true },
  { id: "cdiscount", site: "https://www.cdiscount.com/", nom: "Cdiscount", recherche: (q) => `https://www.cdiscount.com/search/10/${q}.html`, awin: 6948, actif: false },
  { id: "fnac", site: "https://www.fnac.com/", nom: "Fnac", recherche: (q) => `https://www.fnac.com/SearchResult/ResultList.aspx?Search=${q}`, awin: 12665, actif: false },
  { id: "darty", site: "https://www.darty.com/", nom: "Darty", recherche: (q) => `https://www.darty.com/nav/recherche?text=${q}`, awin: 7735, actif: false },
  { id: "boulanger", site: "https://www.boulanger.com/", nom: "Boulanger", recherche: (q) => `https://www.boulanger.com/resultats?tr=${q}`, actif: false },
  { id: "ldlc", site: "https://www.ldlc.com/", nom: "LDLC", recherche: (q) => `https://www.ldlc.com/recherche/${q}/`, actif: false },
  { id: "manomano", site: "https://www.manomano.fr/", nom: "ManoMano", recherche: (q) => `https://www.manomano.fr/recherche/${q}`, awin: 17547, actif: false },
  { id: "backmarket", site: "https://www.backmarket.fr/fr-fr", nom: "Back Market", recherche: (q) => `https://www.backmarket.fr/fr-fr/search?q=${q}`, awin: 25197, actif: false },
];
// Quels marchands pour quel univers de rayon (voir src/app/fr/commun.tsx).
const TECH = ["amazonfr", "fnac", "darty", "boulanger", "cdiscount"];
export const PAR_UNIVERS = {
  tech: TECH, info: ["amazonfr", "ldlc", "fnac", "boulanger", "cdiscount"], mobile: ["amazonfr", "fnac", "boulanger", "backmarket", "cdiscount"],
  maison: ["amazonfr", "darty", "boulanger", "cdiscount", "fnac"], brico: ["amazonfr", "manomano", "cdiscount"], autre: ["amazonfr", "cdiscount", "fnac"],
};
// Lien de sortie : affilié si le programme est actif, sinon la recherche telle quelle.
// Sans requête : la page d'accueil du marchand.
export function lienFr(m, requete) {
  const u = requete ? m.recherche(encodeURIComponent(requete).replace(/%20/g, "+")) : m.site;
  if (!m.actif) return { url: u, rel: "nofollow noopener" };
  if (m.tag) return { url: `${u}${u.includes("?") ? "&" : "?"}tag=${m.tag}`, rel: "sponsored nofollow noopener" };
  if (m.awin) return { url: `https://www.awin1.com/cread.php?awinmid=${m.awin}&awinaffid=${AWIN_EDITEUR}&ued=${encodeURIComponent(u)}`, rel: "sponsored nofollow noopener" };
  return { url: u, rel: "nofollow noopener" };
}
