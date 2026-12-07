// Marchands suivis. Collecte : sitemap public -> page produit -> données JSON-LD schema.org (prix public).
// Affiliation : identifiants publics (visibles dans chaque lien), remplaçables par variable d'environnement.
export const MERCHANTS = [
  {
    id: "coolblue",
    name: "Coolblue",
    country: "BE",
    origin: "https://www.coolblue.be",
    sitemapIndex: "https://sitemaps.coolblue.be/www.coolblue.be/fr/products_1.xml",
    productUrl: /coolblue\.be\/fr\/produit\//,
    // Annonceur Awin : son flux produits est lu par le serveur OVH (scripts/awin-flux.mjs).
    awin: "85165",
    // Coolblue passe par Awin : https://www.awin1.com/cread.php?awinmid=<MID>&awinaffid=<AFFID>&ued=<url>
    affiliate: (url) => {
      const mid = process.env.AWIN_COOLBLUE_MID || "85165", aff = process.env.AWIN_AFFID || "3171293";
      return mid && aff ? `https://www.awin1.com/cread.php?awinmid=${mid}&awinaffid=${aff}&ued=${encodeURIComponent(url)}` : url;
    },
  },
  // Lu par scripts/listes.mjs (pages de rayon), pas par la collecte fiche par fiche.
  { id: "vandenborre", name: "Vanden Borre", country: "BE", origin: "https://www.vandenborre.be", listOnly: true, productUrl: /vandenborre\.be\/fr\//,
    affiliate: (url) => { const mid = process.env.AWIN_VANDENBORRE_MID, aff = process.env.AWIN_AFFID || "3171293"; return mid ? `https://www.awin1.com/cread.php?awinmid=${mid}&awinaffid=${aff}&ued=${encodeURIComponent(url)}` : url; } },
  // Suivis seulement à la demande d'un visiteur (pas de découverte de catalogue).
  { id: "gomibo", name: "Gomibo", country: "BE", origin: "https://www.gomibo.be", requestOnly: true, productUrl: /gomibo\.be\/fr\//, affiliate: (u) => u },
  { id: "alternate", name: "Alternate", country: "BE", origin: "https://fr.alternate.be", requestOnly: true, productUrl: /alternate\.be\/.*html\/product\//, affiliate: (u) => u },
  // Lus par scripts/animaux.mjs et scripts/steam.mjs.
  { id: "zooplus", name: "Zooplus", country: "BE", origin: "https://www.zooplus.be", listOnly: true, productUrl: /zooplus\.be\/shop\/p\//, affiliate: (u) => u },
  // Zooplus en néerlandais (livre en Belgique) : fiches propres, affichées seulement sur wanneerkopen.com.
  { id: "zooplusnl", name: "Zooplus", country: "BE", origin: "https://www.zooplus.nl", listOnly: true, productUrl: /zooplus\.nl\/shop\//, affiliate: (u) => u },
  { id: "maxizoo", name: "Maxi Zoo", country: "BE", origin: "https://www.maxizoo.be", listOnly: true, productUrl: /maxizoo\.be\/fr\/p\//, affiliate: (u) => u },
  { id: "mrbricolage", name: "Mr Bricolage", country: "BE", origin: "https://www.mr-bricolage.be", listOnly: true, productUrl: /mr-bricolage\.be\//, affiliate: (u) => u },
  // IKEA : lu par scripts/ikea.mjs (fiches de meubles).
  { id: "ikea", name: "IKEA", country: "BE", origin: "https://www.ikea.com", listOnly: true, productUrl: /ikea\.com\/be\/fr\/p\//, affiliate: (u) => u },
  // bol : lu par scripts/bol.mjs (rayons alimentés par son catalogue, config/bol.mjs). Lien partenaire bol.
  { id: "bol", name: "Bol", country: "BE", origin: "https://www.bol.com", listOnly: true, productUrl: /bol\.com\/be\/(fr|nl)\/p\//,
    affiliate: (u) => `https://partner.bol.com/click/click?p=2&t=url&s=1565503&f=TXL&url=${encodeURIComponent(u)}&name=fiche` },
  { id: "steam", name: "Steam", country: "BE", origin: "https://store.steampowered.com", listOnly: true, productUrl: /store\.steampowered\.com\/app\//, affiliate: (u) => u },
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
