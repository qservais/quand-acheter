// Marchands suivis. Collecte : sitemap public -> page produit -> données JSON-LD schema.org (prix public).
// Affiliation : renseigner l'identifiant via variable d'environnement une fois inscrit au programme.
export const MERCHANTS = [
  {
    id: "coolblue",
    name: "Coolblue",
    country: "BE",
    origin: "https://www.coolblue.be",
    sitemapIndex: "https://sitemaps.coolblue.be/www.coolblue.be/fr/products_1.xml",
    productUrl: /coolblue\.be\/fr\/produit\//,
    // Coolblue passe par Awin : https://www.awin1.com/cread.php?awinmid=<MID>&awinaffid=<AFFID>&ued=<url>
    affiliate: (url) => {
      const mid = process.env.AWIN_COOLBLUE_MID, aff = process.env.AWIN_AFFID;
      return mid && aff ? `https://www.awin1.com/cread.php?awinmid=${mid}&awinaffid=${aff}&ued=${encodeURIComponent(url)}` : url;
    },
  },
  // Suivis seulement à la demande d'un visiteur (pas de découverte de catalogue).
  { id: "gomibo", name: "Gomibo", country: "BE", origin: "https://www.gomibo.be", requestOnly: true, productUrl: /gomibo\.be\/fr\//, affiliate: (u) => u },
  { id: "alternate", name: "Alternate", country: "BE", origin: "https://fr.alternate.be", requestOnly: true, productUrl: /alternate\.be\/.*html\/product\//, affiliate: (u) => u },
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
