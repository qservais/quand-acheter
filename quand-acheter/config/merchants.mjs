// Marchands suivis. Collecte : sitemap public -> page produit -> données JSON-LD schema.org (prix public).
// Affiliation : renseigner l'identifiant via variable d'environnement une fois inscrit au programme.
export const MERCHANTS = [
  {
    id: "coolblue",
    name: "Coolblue",
    country: "BE",
    origin: "https://www.coolblue.be",
    sitemapIndex: "https://sitemaps.coolblue.be/www.coolblue.be/fr/products_1.xml",
    // Le catalogue est réparti sur plusieurs fichiers : un seul ne contient qu'une partie des produits.
    sitemaps: Array.from({ length: 12 }, (_, i) => `https://sitemaps.coolblue.be/www.coolblue.be/fr/products_${i + 2}.xml`),
    productUrl: /coolblue\.be\/fr\/produit\//,
    // Coolblue passe par Awin : https://www.awin1.com/cread.php?awinmid=<MID>&awinaffid=<AFFID>&ued=<url>
    affiliate: (url) => {
      const mid = process.env.AWIN_COOLBLUE_MID, aff = process.env.AWIN_AFFID;
      return mid && aff ? `https://www.awin1.com/cread.php?awinmid=${mid}&awinaffid=${aff}&ued=${encodeURIComponent(url)}` : url;
    },
  },
  // MediaMarkt renvoie 403 aux robots : désactivé (à remplacer par son flux Awin une fois inscrit).
  {
    disabled: true,
    id: "mediamarkt",
    name: "MediaMarkt",
    country: "BE",
    origin: "https://www.mediamarkt.be",
    sitemapIndex: "https://www.mediamarkt.be/sitemaps/fr/sitemap-index.xml",
    productUrl: /mediamarkt\.be\/fr\/product\//,
    affiliate: (url) => {
      const mid = process.env.AWIN_MEDIAMARKT_MID, aff = process.env.AWIN_AFFID;
      return mid && aff ? `https://www.awin1.com/cread.php?awinmid=${mid}&awinaffid=${aff}&ued=${encodeURIComponent(url)}` : url;
    },
  },
];
