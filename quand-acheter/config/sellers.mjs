// Autres marchands comparés : robots.txt lisible et autorisant les fiches, prix public en JSON-LD.
export const SELLERS = [
  { id: "mediamarkt", name: "MediaMarkt", origin: "https://www.mediamarkt.be", sitemap: "https://www.mediamarkt.be/sitemaps/fr/sitemap-index.xml", sub: /productdetails/, product: /\/fr\/product\//, slug: (u) => u.split("/").pop().replace(/^_/, "").replace(/-\d+\.html$/, "") },
  { id: "alternate", name: "Alternate", origin: "https://fr.alternate.be", sitemap: "https://fr.alternate.be/sitemap.xml.gz", sub: /article/, product: /\/html\/product\//, slug: (u) => u.split("/").slice(3, 5).join("-") },
  { id: "gomibo", name: "Gomibo", origin: "https://www.gomibo.be", sitemap: "https://www.gomibo.be/Sitemap_be.xml", sub: /fr_be\/Sitemap_leverbare_(toestellen|tablets)/, product: /\/fr\/(?!accessoire)[^/]+(\/(?!avis|tips|accessoires|prix|abonnement)[^/]+)?$/, slug: (u) => u.split("/").slice(4).join("-") },
  // Stock par magasin, non publié dans la page : prix affiché, disponibilité à vérifier.
  { id: "electrodepot", name: "Electro Dépôt", origin: "https://www.electrodepot.be", sitemap: "https://www.electrodepot.be/sitemap-produit-fr.xml", store: true, product: /\/fr\/[^/]+\.html$/, slug: (u) => u.split("/").pop().replace(/\.html$/, "") },
  { id: "eldi", name: "Eldi", origin: "https://www.eldi.be", sitemap: "https://www.eldi.be/sitemap_fr.xml", product: /\/fr\//, slug: (u) => u.split("/").pop() },
];
