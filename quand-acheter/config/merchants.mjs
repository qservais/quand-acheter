// Marchands suivis. Collecte : sitemap public -> page produit -> données JSON-LD schema.org (prix public).
// Affiliation : identifiants publics (visibles dans chaque lien), remplaçables par variable d'environnement.
import { readFileSync } from "node:fs";
import { join } from "node:path";

// Programmes Daisycon acceptés, avec leur lien de suivi : data/daisycon.json, réécrit chaque matin par pilote/metriques.mjs.
// Tant que le programme n'y figure pas (inscription en attente), le lien reste direct.
const DAISYCON = (() => { try { return JSON.parse(readFileSync(join(process.cwd(), "data", "daisycon.json"), "utf8")).acceptes ?? []; } catch { return []; } })();
export const daisyconAccepte = (programme) => DAISYCON.some((x) => x.id === programme);
// dl par défaut : chemin de la page sur le site du magasin (Daisycon refuse l'adresse complète : page 404).
const cheminMagasin = (url) => { try { const u = new URL(url); return u.pathname.replace(/^\//, "") + u.search; } catch { return url; } };
// L'API Daisycon donne le lien sans protocole (« //bdt9.net/c/?…&ws=#SUB_ID# ») : https ajouté, marqueur de sous-identifiant (#SUB_ID# ou #SUBID#) vidé.
// Un autre marqueur inconnu (#…#) : pas de lien de suivi.
export const suiviDaisycon = (p, chemin = cheminMagasin) => {
  const base = p?.liensProfonds && typeof p.lien === "string" ? p.lien.trim().replace(/^\/\//, "https://").replace(/#SUB_?ID#/g, "") : "";
  if (!/^https:\/\//.test(base) || /#[A-Z_]+#/.test(base)) return (u) => u;
  return (url) => `${base}${base.includes("?") ? "&" : "?"}dl=${encodeURIComponent(chemin(url))}`;
};
export const daisycon = (programme, chemin) => suiviDaisycon(DAISYCON.find((x) => x.id === programme), chemin);
// Domaines de suivi Daisycon admis dans SUIVI : ceux déjà vus, plus ceux des programmes acceptés.
const HOTES_DAISYCON = [...new Set(["jdt8.net", "bdt9.net", ...DAISYCON.map((x) => { try { return new URL(String(x.lien).replace(/^\/\//, "https://")).hostname; } catch { return ""; } })])].filter((h) => /^[a-z0-9.-]+\.[a-z]+$/.test(h)).map((h) => h.replace(/\./g, "\\."));

// Magasins retirés le 23 décembre 2026 : aucun lien rémunéré chez eux (décision du propriétaire : pas de fiche sans affiliation). Leurs fiches et leurs
// offres sont ôtées par scripts/retirer-magasins.mjs, et un ancien dépôt du serveur ne les remet pas (scripts/releve-fusion.mjs). Un programme
// accepté (Zooplus BE et Maxi Zoo sont en attente chez Awin) : les ôter d'ici, puis brancher leur flux comme les autres annonceurs Awin.
export const RETIRES = new Set(["zooplus", "zooplusnl", "maxizoo", "ikea", "mrbricolage"]);
// livre : pays où le magasin livre, d’après sa page de livraison officielle (france/LISEZMOI.md). En cas de doute, le pays n’y est pas.
// Une offre n’apparaît sur une fiche que si le magasin livre le pays de la fiche (src/lib/pays.ts).
export const MERCHANTS = [
  {
    // Depuis le 11/12/2026, Coolblue refuse notre robot (403 partout, robots.txt compris) : on respecte ce refus,
    // ses pages ne sont plus lues. Ses prix viennent de son flux Awin, lu par le serveur OVH.
    listOnly: true,
    id: "coolblue", livre: ["BE"],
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
  // Vanden Borre (annonceur Awin 12677, invitation reçue le 21 décembre 2026) : seulement par son flux Awin, lu par le serveur OVH toutes les deux heures
  // (le flux est renouvelé une fois par jour). Plus aucune lecture de son site depuis le 1/01/2027, choix de Quentin.
  { id: "vandenborre", livre: ["BE"], name: "Vanden Borre", country: "BE", origin: "https://www.vandenborre.be", listOnly: true, awin: "12677", productUrl: /vandenborre\.be\/fr\//,
    affiliate: (url) => `https://www.awin1.com/cread.php?awinmid=12677&awinaffid=${process.env.AWIN_AFFID || "3171293"}&ued=${encodeURIComponent(url)}` },
  // Suivis seulement à la demande d'un visiteur (pas de découverte de catalogue).
  { id: "gomibo", livre: ["BE", "FR"], name: "Gomibo", country: "BE", origin: "https://www.gomibo.be", requestOnly: true, productUrl: /gomibo\.be\/fr\//, affiliate: (u) => u },
  // Alternate passe par Daisycon (programme 12698) : lien de suivi dès que l'inscription est acceptée.
  { id: "alternate", livre: ["BE"], name: "Alternate", country: "BE", origin: "https://fr.alternate.be", requestOnly: true, productUrl: /alternate\.be\/.*html\/product\//, affiliate: daisycon(12698) },
  // bol : lu par scripts/bol.mjs (rayons alimentés par son catalogue, config/bol.mjs). Lien partenaire bol.
  { id: "bol", livre: ["BE"], name: "Bol", country: "BE", origin: "https://www.bol.com", listOnly: true, productUrl: /bol\.com\/be\/(fr|nl)\/p\//,
    affiliate: (u) => `https://partner.bol.com/click/click?p=2&t=url&s=1565503&f=TXL&url=${encodeURIComponent(u)}&name=fiche` },
  // DreamLand (jouets, annonceur Awin 16159, accepté le 8 décembre 2026) : seulement par son flux Awin (aucune lecture de son site).
  // Ses prix s'ajoutent, par code-barres, aux fiches existantes (LEGO, jeux de société…) ; de nouvelles fiches seulement
  // (1/01/2027, config/categories-flux.mjs, RAYONS_SURS) pour LEGO, jeux PS5 et Switch, jeux de société et puzzles en stock sans fiche, et dans les rayons de cartes à collectionner (creerDans) : boosters, coffrets et decks scellés en français, que bol vend peu ; et ses consoles
  // (sa catégorie « Consoles » seulement, config/categories-flux.mjs, RAYONS_SURS) : chez bol, la PS5 n'est vendue que par des revendeurs, à plus de 1 000 €.
  { id: "dreamland", livre: ["BE"], name: "DreamLand", country: "BE", origin: "https://www.dreamland.be", listOnly: true, sansCreation: true, creerDans: /^(?:cartes-(?!memoire)|(?:consoles|jeux-video|lego|jeux-de-societe|puzzles|coffrets-de-jeu|figurines|poupees|peluches|vehicules-jouets|jouets-eveil|piscines|trottinettes|enceintes|ecouteurs-casques|casques-gaming|claviers-souris|tablettes|appareils-instantanes)$)/, awin: "16159", productUrl: /dreamland\.be\/fr\/produits\//,
    affiliate: (url) => `https://www.awin1.com/cread.php?awinmid=16159&awinaffid=${process.env.AWIN_AFFID || "3171293"}&ued=${encodeURIComponent(url)}` },
  // Lotana (jeux de société et puzzles, Daisycon 17333, accepté le 9 décembre 2026) : seulement par son flux Daisycon (scripts/awin-flux.mjs, « d17333 »).
  // Ses prix s'ajoutent, par code-barres, aux fiches existantes ; aucune fiche créée (flux en néerlandais seulement).
  { id: "lotana", livre: ["BE", "FR"], name: "Lotana", country: "BE", origin: "https://www.lotana.be", listOnly: true, sansCreation: true, awin: "d17333", productUrl: /lotana\.be\/(fr|nl)\//,
    // Lien de suivi Daisycon (identifiants publics du lien du flux) ; dl = chemin sur lotana.be, pas l'adresse complète (sinon page 404).
    affiliate: (url) => { try { const u = new URL(url); return /(^|\.)lotana\.be$/.test(u.hostname) ? `https://jdt8.net/c/?si=17333&li=1760419&wi=458049&ws=&dl=${encodeURIComponent(u.pathname.replace(/^\//, "") + u.search)}` : url; } catch { return url; } } },
  // Valhalla Board Games (jeux de société et puzzles, Daisycon 16834, accepté le 24 décembre 2026) : seulement par son flux Daisycon (scripts/awin-flux.mjs, « d16834 »).
  // Ses prix s'ajoutent, par code-barres, aux fiches existantes ; aucune fiche créée (site et flux en néerlandais, jeux en néerlandais ou en anglais).
  { id: "valhalla", livre: ["BE", "FR"], name: "Valhalla", country: "NL", origin: "https://www.valhallaboardgames.nl", listOnly: true, sansCreation: true, awin: "d16834", productUrl: /valhallaboardgames\.nl\/nl\//, affiliate: daisycon(16834) },
  // LEGO.com (boutique officielle, Daisycon 18488 « LEGO (EU) », accepté le 17 décembre 2026) : seulement par son flux Daisycon (scripts/awin-flux.mjs, « d18488 ») ;
  // lego.com refuse notre robot (403) : aucune lecture de son site. Ses prix s'ajoutent, par code-barres, aux fiches existantes ; aucune fiche créée.
  // Désactivé tant que le programme n'est pas dans data/daisycon.json (ni prix, ni lien). Les offres gardent le lien produit du flux (déjà suivi).
  // Programme Rakuten revendu par Daisycon : dl n'est pas le chemin sur lego.com mais un lien Rakuten (link?id=…&offerid=…&murl=<adresse lego.com>),
  // comme dans le flux. Pas de lien de secours construit pour une page lego.com absente du flux (offerid sans produit : format non vérifié) :
  // une telle page n'a pas de lien de suivi, donc aucun lien sortant (règle unique, lienRemunere). fluxSuivi : rémunéré par les seuls liens du flux.
  { id: "lego", disabled: !daisyconAccepte(18488), livre: ["BE"], name: "LEGO.com", country: "BE", origin: "https://www.lego.com", listOnly: true, sansCreation: true, awin: "d18488", productUrl: /lego\.com\/fr-be\/product\//,
    fluxSuivi: true, affiliate: (url) => url },
  // Joybuy BNL (JD.com au Benelux, annonceur Awin 123930, accepté le 11 décembre 2026) : seulement par son flux Awin (son site refuse les robots).
  // Ses prix s'ajoutent, par code-barres, aux fiches existantes ; aucune fiche créée (flux en anglais et en néerlandais). Livre la Belgique et les Pays-Bas.
  { id: "joybuy", livre: ["BE"], name: "Joybuy", country: "BE", origin: "https://www.joybuy.nl", listOnly: true, sansCreation: true, awin: "123930", productUrl: /joybuy\.nl\//,
    affiliate: (url) => `https://www.awin1.com/cread.php?awinmid=123930&awinaffid=${process.env.AWIN_AFFID || "3171293"}&ued=${encodeURIComponent(url)}` },
  // Conrad BE (annonceur Awin 127983, accepté le 15 décembre 2026) : seulement par son flux Awin, aucune lecture de son site.
  // Ses prix s'ajoutent, par code-barres, aux fiches existantes ; aucune fiche créée. Le flux donne la page néerlandaise, gardée telle quelle.
  { id: "conrad", livre: ["BE"], name: "Conrad", country: "BE", origin: "https://www.conrad.be", listOnly: true, sansCreation: true, awin: "127983", productUrl: /conrad\.be\/(fr|nl)\/p\//,
    affiliate: (url) => `https://www.awin1.com/cread.php?awinmid=127983&awinaffid=${process.env.AWIN_AFFID || "3171293"}&ued=${encodeURIComponent(url)}` },
  // LG BE (boutique en ligne de LG en Belgique, annonceur Awin 129095, accepté le 16 décembre 2026) : seulement par son flux Awin.
  // Ses prix s'ajoutent, par code-barres, aux fiches existantes (téléviseurs, écrans, électroménager LG) ; fiches créées pour ses modèles absents
  // du site (1/01/2027), au code-barres, dans les rayons de RAYONS_SURS (config/categories-flux.mjs).
  { id: "lg", livre: ["BE"], name: "LG", country: "BE", origin: "https://www.lg.com", listOnly: true, sansCreation: true, creerDans: /./, ficheParCode: true, awin: "129095", productUrl: /lg\.com\/be_(fr|nl)\//,
    affiliate: (url) => `https://www.awin1.com/cread.php?awinmid=129095&awinaffid=${process.env.AWIN_AFFID || "3171293"}&ued=${encodeURIComponent(url)}` },
  // Acer BE (boutique en ligne d'Acer en Belgique, annonceur Awin 63342, accepté le 23 décembre 2026) : seulement par son flux Awin,
  // son site coupe la connexion à notre robot (refus respecté, aucune lecture). Ses prix s'ajoutent, par code-barres, aux fiches existantes ;
  // fiches créées pour ses ordinateurs et écrans absents du site (1/01/2027), comme LG.
  { id: "acer", livre: ["BE"], name: "Acer", country: "BE", origin: "https://store.acer.com", listOnly: true, sansCreation: true, creerDans: /./, ficheParCode: true, awin: "63342", productUrl: /store\.acer\.com\/(fr|nl)-be\//,
    affiliate: (url) => `https://www.awin1.com/cread.php?awinmid=63342&awinaffid=${process.env.AWIN_AFFID || "3171293"}&ued=${encodeURIComponent(url)}` },
  // tink BE (maison connectée, annonceur Awin 86417) : branché le 23 décembre 2026, seulement par son flux Awin, aucune lecture de son site.
  // Ses prix s'ajoutent, par code-barres, aux fiches existantes ; aucune fiche créée (site en néerlandais seulement).
  // plafond : il vend des lots sous le code-barres d'un seul de leurs produits ; au-delà de 1,5 fois le prix de la fiche, l'offre est écartée.
  { id: "tink", livre: ["BE"], name: "tink", country: "BE", origin: "https://www.tink.be", listOnly: true, sansCreation: true, awin: "86417", plafond: 1.5, productUrl: /tink\.be\/p\//,
    affiliate: (url) => `https://www.awin1.com/cread.php?awinmid=86417&awinaffid=${process.env.AWIN_AFFID || "3171293"}&ued=${encodeURIComponent(url)}` },
  // Brickworld (boutique belge de sets LEGO, annonceur Awin 132015, accepté le 26 décembre 2026) : lu par scripts/brickworld.mjs (sa liste publique de produits),
  // pas par son flux Awin, qui n'a pas de codes-barres. Ses prix se relient aux fiches par le numéro du set ; fiches créées seulement pour les sets absents de LEGO.com.
  { id: "brickworld", livre: ["BE", "FR"], name: "Brickworld", country: "BE", origin: "https://brickworld.be", listOnly: true, productUrl: /brickworld\.be\/fr\/products\//,
    affiliate: (url) => `https://www.awin1.com/cread.php?awinmid=132015&awinaffid=${process.env.AWIN_AFFID || "3171293"}&ued=${encodeURIComponent(url)}` },
  { id: "steam", livre: ["BE", "FR"], name: "Steam", country: "BE", origin: "https://store.steampowered.com", listOnly: true, productUrl: /store\.steampowered\.com\/app\//, affiliate: (u) => u },
  // Costway (meubles, jardin, jouets, puériculture, animalerie ; Effinity, programme « Costway - Standard & Network », accepté le 10 décembre 2026) : livre la France, pas la Belgique.
  // Fiches France seulement (SEULS_FR) : sur quandacheter.com/fr/ uniquement. Prix et nouvelles fiches par son flux produits Effinity
  // (scripts/effinity.mjs ; effinity = id_affilieur de l'annonceur dans la liste des flux ; rayons : config/effinity.mjs).
  { id: "costway", livre: ["FR"], name: "Costway", country: "FR", origin: "https://www.costway.fr", listOnly: true, effinity: "660025775", productUrl: /costway\.fr\//,
    // Lien de suivi Effinity, le même que celui du flux (id_compteur du flux produits, l'adresse de la page en paramètre url).
    affiliate: (url) => /^https:\/\/track\.effiliation\.com\//.test(url) ? url : `https://track.effiliation.com/servlet/effi.redir?id_compteur=23355714&url=${encodeURIComponent(url)}` },
  // MediaMarkt renvoie 403 aux robots : désactivé (à remplacer par son flux Awin une fois inscrit).
  {
    disabled: true,
    id: "mediamarkt", livre: ["BE"],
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
// Liens rémunérés : règle unique du site. Un lien vers un magasin n'est émis que s'il est réellement un lien de suivi
// (Awin, bol partenaires, Daisycon accepté, Effinity, Amazon avec notre tag, Sovrn). Sinon : aucun lien sortant (le prix peut rester en texte).
// Awin a deux formats : le lien profond (awinmid = annonceur, awinaffid = nous) et le lien d'une création, celui des bannières (config/bannieres.mjs :
// s = visuel, v = annonceur, r = nous). Sans le second, les bannières LG passaient pour des liens non payés.
export const SUIVI = new RegExp(String.raw`^https:\/\/(?:www\.awin1\.com\/cread\.php\?(?:(?=.*awinmid=\d)(?=.*awinaffid=\d)|(?=(?:.*&)?s=\d)(?=.*&v=\d)(?=.*&r=\d))|partner\.bol\.com\/click\/|(?:${HOTES_DAISYCON.join("|")})\/c\/\?(?=.*si=\d)|track\.effiliation\.com\/servlet\/effi\.redir\?id_compteur=\d|www\.amazon\.(?:com\.be|fr|nl|de)\/[^#]*[?&]tag=[\w-]+|sovrn\.co\/)`);
// Amazon.com.be, .nl et .de masqués depuis le refus du programme Partenaires Amazon Belgique du 21/12/2026.
// Amazon.fr (compte Partenaires français, tag quandachete0c-21) reste actif : le propriétaire l'a confirmé le 22/12/2026 (ticket #463).
// Remettre false pour tout faire réapparaître (public/france.js règle Amazon.fr avec sa variable AMAZON).
export const AMAZON_MASQUE = true;
const AMAZON = /^https:\/\/www\.amazon\.(?!fr\/)/;
export const estSuivi = (u) => typeof u === "string" && SUIVI.test(u) && !(AMAZON_MASQUE && AMAZON.test(u));
// Lien rémunéré vers la page `url` d'un marchand suivi (config ci-dessus), ou null s'il n'y en a pas (marchand inconnu, non partenaire, programme pas encore accepté).
export const lienRemunere = (id, url) => {
  if (!url) return null; if (estSuivi(url)) return url;
  const m = MERCHANTS.find((x) => x.id === id), u = m && !m.disabled ? m.affiliate(url) : null;
  return estSuivi(u) ? u : null;
};
// Marchand rémunéré : son lien sortant est un lien de suivi.
// Un marchand rémunéré par les seuls liens de son flux (fluxSuivi, LEGO.com) l'est tant qu'il est actif : ses offres gardent le lien du flux, déjà suivi.
export const estRemunere = (id) => { const m = MERCHANTS.find((x) => x.id === id); return m?.fluxSuivi ? !m.disabled : !!lienRemunere(id, `${m?.origin ?? "https://exemple.be"}/p`); };
// Fiches France seulement : celles des magasins qui ne livrent pas la Belgique (Costway). Elles ne vont que sur la variante France (/fr/) :
// ni sur quandacheter.com ni sur wanneerkopen.com (src/lib/data.ts, src/lib/offers.ts), jamais reliées par code-barres aux fiches belges (scripts/garder.mjs).
export const SEULS_FR = new Set(MERCHANTS.filter((m) => m.livre && !m.livre.includes("BE")).map((m) => m.id));
// Fiches jamais montrées sur la variante France (quandacheter.com/fr/) : les conditions d’affiliation bol (art. 3.16) réservent
// ses contenus (titres, photos, prix) au marché belge et néerlandais.
export const PAS_EN_FRANCE = new Set(["bol"]);
