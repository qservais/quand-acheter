// Autres marchands comparés : robots.txt lisible et autorisant les fiches, prix public en JSON-LD.
// livre : pays livrés (voir config/merchants.mjs et france/LISEZMOI.md).
export const SELLERS = [
  { id: "artcraft", livre: ["BE"], name: "Art & Craft", origin: "https://www.artandcraft.com", sitemap: "https://www.artandcraft.com/feeds/sitemap-befr-index.xml", sub: /befr/, product: /\/be-fr\/[^/]+-\d+\.html$/, slug: (u) => u.split("/").pop().replace(/-\d+\.html$/, "") },
  { id: "alternate", livre: ["BE"], name: "Alternate", origin: "https://fr.alternate.be", sitemap: "https://fr.alternate.be/sitemap.xml.gz", sub: /article/, product: /\/html\/product\//, slug: (u) => u.split("/").slice(3, 5).join("-") },
  { id: "gomibo", livre: ["BE", "FR"], name: "Gomibo", origin: "https://www.gomibo.be", sitemap: "https://www.gomibo.be/Sitemap_be.xml", sub: /fr_be\/Sitemap_leverbare_(toestellen|tablets)/, product: /\/fr\/(?!accessoire)[^/]+(\/(?!avis|tips|accessoires|prix|abonnement)[^/]+)?$/, slug: (u) => u.split("/").slice(4).join("-") },
  // Stock par magasin, non publié dans la page : prix affiché, disponibilité à vérifier.
  { id: "electrodepot", livre: ["BE"], name: "Electro Dépôt", origin: "https://www.electrodepot.be", sitemap: "https://www.electrodepot.be/sitemap-produit-fr.xml", store: true, product: /\/fr\/[^/]+\.html$/, slug: (u) => u.split("/").pop().replace(/\.html$/, "") },
];
